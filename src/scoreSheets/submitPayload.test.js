import { describe, it, expect } from 'vitest';
import { buildParticipants, computeTotals, rankByScore, tiebreaksOf } from './submitPayload';
import { sumRounds } from './schemas/sixnimmt';
import { stillTied, tieWinNote } from './shared/tieBreak';
import { SCORE_SCHEMAS } from './schemas/index';

const P = (...ids) => ids.map(id => ({ memberId: id, nickname: `p${id}` }));
const placements = (res) => Object.fromEntries(res.participants.map(p => [p.memberId, p.placement]));
const parsed = (res, id) => JSON.parse(res.participants.find(p => p.memberId === id).scoresJson);

// 입력 기본값 — 각 테스트는 필요한 것만 덮어쓴다
const base = {
  scores: {}, duelWinnerId: null, duelWinCondition: null, outcomeInputs: {},
  chipCountDeltas: {}, chipStart: '', chipCounts: {},
  chipResults: null, chipWinnerIds: [], chipBuyIns: {}, chipBuyIn: '',
  rankMode: false, rankInputs: {}, roundTotals: {},
};

describe('rankByScore', () => {
  it('높은 점수가 1위, 같은 점수는 동순위, 다음은 건너뛴다', () => {
    expect(rankByScore(P(1, 2, 3, 4), { 1: 10, 2: 7, 3: 7, 4: 3 }, false)).toEqual({ 1: 1, 2: 2, 3: 2, 4: 4 });
  });
  it('lowestWins면 낮은 점수가 1위', () => {
    expect(rankByScore(P(1, 2, 3), { 1: 30, 2: 5, 3: 12 }, true)).toEqual({ 2: 1, 3: 2, 1: 3 });
  });
  it('전원 동점이면 전원 1위', () => {
    expect(rankByScore(P(1, 2, 3), { 1: 4, 2: 4, 3: 4 }, false)).toEqual({ 1: 1, 2: 1, 3: 1 });
  });
});

describe('computeTotals', () => {
  it('카탄: 도시 ×2, 최장 도로·최대 군대 체크는 +2', () => {
    const scores = {
      settlement: { 1: '3', 2: '2' }, cities: { 1: '2', 2: '1' },
      longest_road: { 1: true, 2: false }, largest_army: { 1: false, 2: true }, vp_cards: { 1: '1', 2: '' },
    };
    expect(computeTotals({ schema: SCORE_SCHEMAS[1], players: P(1, 2), scores })).toEqual({ 1: 3 + 4 + 2 + 1, 2: 2 + 2 + 2 });
  });
  it('감점 칸(negative)은 입력 부호와 상관없이 뺀다 — 아줄', () => {
    const azul = SCORE_SCHEMAS[4];
    const scores = Object.fromEntries(azul.categories.map(c => [c.key, { 1: '5' }]));
    scores.negative = { 1: '3' };
    const positive = azul.categories.filter(c => !c.negative).length * 5;
    expect(computeTotals({ schema: azul, players: P(1), scores })[1]).toBe(positive - 3);
    scores.negative = { 1: '-3' };
    expect(computeTotals({ schema: azul, players: P(1), scores })[1]).toBe(positive - 3);
  });
  it('allowNegative 칸은 음수를 그대로 더한다 — 7원더스 군사', () => {
    expect(computeTotals({ schema: SCORE_SCHEMAS[2], players: P(1), scores: { military: { 1: '-4' } } })[1]).toBe(-4);
  });
  it('섹션형(카스카디아)은 모든 섹션 칸을 더한다, 빈 칸·숫자 아님은 0', () => {
    const cascadia = SCORE_SCHEMAS[3];
    const cats = cascadia.sections.flatMap(s => s.categories);
    const scores = Object.fromEntries(cats.map((c, i) => [c.key, { 1: i === 0 ? 'x' : '1' }]));
    expect(computeTotals({ schema: cascadia, players: P(1), scores })[1]).toBe(cats.length - 1);
  });
  it('라운드제는 테이블이 준 roundTotals를 그대로 쓴다', () => {
    const roundTotals = { 1: 50, 2: 20 };
    expect(computeTotals({ schema: SCORE_SCHEMAS[8], players: P(1, 2), scores: {}, roundTotals })).toBe(roundTotals);
  });
});

describe('buildParticipants', () => {
  it('일반 점수 게임: 합계 순위 + 칸별 점수를 scoresJson으로', () => {
    const schema = { type: 'flat', categories: [{ key: 'a' }, { key: 'b' }] };
    const res = buildParticipants({ ...base, schema, players: P(1, 2, 3), scores: { a: { 1: '5', 2: '9', 3: '5' }, b: { 1: '1', 2: '0', 3: '1' } } });
    expect(placements(res)).toEqual({ 1: 2, 2: 1, 3: 2 });
    expect(parsed(res, 1)).toEqual({ a: '5', b: '1' });
  });

  it('카탄: 체크 보너스가 순위를 가른다', () => {
    const scores = { settlement: { 1: '4', 2: '4' }, cities: { 1: '0', 2: '0' }, longest_road: { 1: false, 2: true }, largest_army: { 1: false, 2: false }, vp_cards: { 1: '', 2: '' } };
    const res = buildParticipants({ ...base, schema: SCORE_SCHEMAS[1], players: P(1, 2), scores });
    expect(placements(res)).toEqual({ 1: 2, 2: 1 });
    expect(parsed(res, 2).longest_road).toBe(true);
  });

  it('점수 칸을 하나도 안 채우면 오류 — 빈 칸·체크 안 함은 입력이 아니고, 직접 쓴 0은 입력', () => {
    const empty = { settlement: { 1: '', 2: '' }, longest_road: { 1: false, 2: false } };
    expect(buildParticipants({ ...base, schema: SCORE_SCHEMAS[1], players: P(1, 2), scores: empty }))
      .toEqual({ error: 'scoresRequired' });
    expect(buildParticipants({ ...base, schema: SCORE_SCHEMAS[1], players: P(1, 2), scores: {} }))
      .toEqual({ error: 'scoresRequired' });
    const zero = { settlement: { 1: '0' } };
    expect(buildParticipants({ ...base, schema: SCORE_SCHEMAS[1], players: P(1, 2), scores: zero }).participants).toHaveLength(2);
  });

  it('조건 승리(conditional): 승자 1등·나머지 2등, 승리 조건 저장', () => {
    const schema = { type: 'conditional', categories: [] };
    expect(buildParticipants({ ...base, schema, players: P(1, 2) })).toEqual({ error: 'winnerRequired' });
    const res = buildParticipants({ ...base, schema, players: P(1, 2), duelWinnerId: 2, duelWinCondition: 'ring' });
    expect(placements(res)).toEqual({ 1: 2, 2: 1 });
    expect(parsed(res, 2)).toEqual({ win_condition: 'ring', won: true });
    expect(parsed(res, 1)).toEqual({ win_condition: 'ring', won: false });
  });

  it('1:1 대결(7원더스 대결·스플렌더 대결): 승자 1등, 칸 점수 없으면 0', () => {
    for (const id of [6, 15]) {
      const schema = SCORE_SCHEMAS[id];
      expect(buildParticipants({ ...base, schema, players: P(1, 2) })).toEqual({ error: 'winnerRequired' });
      const res = buildParticipants({ ...base, schema, players: P(1, 2), duelWinnerId: 1, duelWinCondition: 'military' });
      expect(placements(res)).toEqual({ 1: 1, 2: 2 });
      expect(parsed(res, 1)).toMatchObject({ win_condition: 'military', won: true });
    }
  });

  it('승/무/패: 승→무→패 순, 같은 결과는 동순위 (승/무/무/패 → 1,2,2,4)', () => {
    const schema = { type: 'outcome' };
    expect(buildParticipants({ ...base, schema, players: P(1, 2), outcomeInputs: { 1: 'win' } })).toEqual({ error: 'outcomeRequired' });
    const res = buildParticipants({ ...base, schema, players: P(1, 2, 3, 4), outcomeInputs: { 1: 'draw', 2: 'loss', 3: 'win', 4: 'draw' } });
    expect(placements(res)).toEqual({ 3: 1, 1: 2, 4: 2, 2: 4 });
    expect(parsed(res, 2)).toEqual({ outcome: 'loss' });
  });

  it('칩 세기: 많이 남긴 순, 같은 금액 동순위, 합계 0이면 확인 없이 저장', () => {
    const schema = { type: 'chip', chipMode: 'count' };
    const res = buildParticipants({
      ...base, schema, players: P(1, 2, 3, 4),
      chipCountDeltas: { 1: 0, 2: 300, 3: -300, 4: 0 }, chipStart: '1000', chipCounts: { 1: { 100: 10 } },
    });
    expect(placements(res)).toEqual({ 2: 1, 1: 2, 4: 2, 3: 4 });
    expect(res.confirmChipSum).toBeUndefined();
    expect(res.participants.find(p => p.memberId === 2)).toMatchObject({ chipDelta: 300, buyIns: 1 });
    expect(parsed(res, 1)).toEqual({ chip: 0, chipStart: 1000, chipCounts: { 100: 10 } });
  });

  it('칩 세기: 빈 사람 있으면 오류, 너무 크면 오류, 합계가 0이 아니면 확인 요청', () => {
    const schema = { type: 'chip', chipMode: 'count' };
    expect(buildParticipants({ ...base, schema, players: P(1, 2), chipCountDeltas: { 1: 10, 2: null } })).toEqual({ error: 'chipCountRequired' });
    expect(buildParticipants({ ...base, schema, players: P(1, 2), chipCountDeltas: { 1: 3e9, 2: -3e9 } })).toEqual({ error: 'chipTooLarge' });
    const res = buildParticipants({ ...base, schema, players: P(1, 2), chipCountDeltas: { 1: 100, 2: -50 }, chipStart: '500' });
    expect(res.confirmChipSum).toBe(50);
    expect(placements(res)).toEqual({ 1: 1, 2: 2 });
  });

  it('칩 바이인: 우승자 전원 1등·나머지 2등, 바이인 정보 저장', () => {
    const schema = { type: 'chip' };
    const input = { ...base, schema, players: P(1, 2, 3), chipBuyIn: '1000', chipBuyIns: { 1: 1, 2: 2, 3: 1 } };
    expect(buildParticipants({ ...input, chipResults: null })).toEqual({ error: 'chipRequired' });
    expect(buildParticipants({ ...input, chipResults: { 1: 0, 2: 0, 3: 0 }, chipWinnerIds: [1, 2, 3] })).toEqual({ error: 'chipAllWinners' });
    expect(buildParticipants({ ...input, chipResults: { 1: 3e9, 2: 0, 3: 0 }, chipWinnerIds: [1] })).toEqual({ error: 'chipTooLarge' });
    const res = buildParticipants({ ...input, chipResults: { 1: 3000, 2: -2000, 3: -1000 }, chipWinnerIds: [1] });
    expect(placements(res)).toEqual({ 1: 1, 2: 2, 3: 2 });
    expect(res.participants.find(p => p.memberId === 2)).toMatchObject({ chipDelta: -2000, buyIns: 2 });
    expect(parsed(res, 1)).toEqual({ chip: 3000, buyIn: 1000, buyIns: 1, chipWon: true });
  });

  it('순위 직접 입력(simple 게임 또는 순위 모드): 입력한 순위 그대로, scoresJson 없음', () => {
    expect(buildParticipants({ ...base, schema: { type: 'simple' }, players: P(1, 2), rankInputs: { 1: 1 } })).toEqual({ error: 'selectAllRanks' });
    const res = buildParticipants({ ...base, schema: { type: 'simple' }, players: P(1, 2), rankInputs: { 1: 2, 2: 1 } });
    expect(res.participants).toEqual([{ memberId: 1, placement: 2, scoresJson: null }, { memberId: 2, placement: 1, scoresJson: null }]);
    // 점수형 게임(카탄)이라도 순위 모드를 켜면 입력한 순위가 우선
    const ranked = buildParticipants({ ...base, schema: SCORE_SCHEMAS[1], players: P(1, 2), rankMode: true, rankInputs: { 1: 1, 2: 1 } });
    expect(placements(ranked)).toEqual({ 1: 1, 2: 1 });
  });

  it('라운드제: roundTotals로 순위, 전체 기록을 그대로 저장 (루미큐브는 낮은 점수가 1위)', () => {
    const scores = { _data: { all: '{"rounds":[1]}' } };
    const uno = buildParticipants({ ...base, schema: SCORE_SCHEMAS[8], players: P(1, 2), scores, roundTotals: { 1: 10, 2: 40 } });
    expect(placements(uno)).toEqual({ 1: 2, 2: 1 });
    expect(uno.participants[0].scoresJson).toBe('{"rounds":[1]}');
    const rummi = buildParticipants({ ...base, schema: SCORE_SCHEMAS[9], players: P(1, 2), scores, roundTotals: { 1: 10, 2: 40 } });
    expect(placements(rummi)).toEqual({ 1: 1, 2: 2 });
  });

  it('라운드제: 기록이 없으면 scoresJson은 null', () => {
    const res = buildParticipants({ ...base, schema: SCORE_SCHEMAS[17], players: P(1, 2), roundTotals: { 1: 1, 2: 0 } });
    expect(res.participants[0].scoresJson).toBeNull();
  });

  it('래드랜즈·다이스 스론: 승패를 안 고르면 오류', () => {
    for (const id of [14, 19]) {
      expect(buildParticipants({ ...base, schema: SCORE_SCHEMAS[id], players: P(1, 2) })).toEqual({ error: 'selectWinLoss' });
    }
  });
});

// ── 2026-12 새 점수판 5종 — 조사 파일(docs/reference/boardgames/*.md) 예시 점수 그대로 ──
describe('새 점수판 5종', () => {
  const run = (id, scores, extra = {}) => buildParticipants({ ...base, schema: SCORE_SCHEMAS[id], players: P(1, 2, 3), scores, ...extra });
  const col = (a, b, c) => ({ 1: String(a), 2: String(b), 3: String(c) });

  it('요트 다이스: 상단 63점 이상이면 보너스 35 자동 (232 / 218 / 203)', () => {
    const scores = { upper: col(65, 58, 70), lower: col(132, 160, 98) };
    expect(computeTotals({ schema: SCORE_SCHEMAS[22], players: P(1, 2, 3), scores })).toEqual({ 1: 232, 2: 218, 3: 203 });
    expect(placements(run(22, scores))).toEqual({ 1: 1, 2: 2, 3: 3 });
    expect(parsed(run(22, scores), 1).bonus).toBe(35);
  });
  it('요트 다이스: 62점은 보너스 없음, 63점은 있음', () => {
    const scores = { upper: col(62, 63, 0), lower: col(0, 0, 0) };
    expect(computeTotals({ schema: SCORE_SCHEMAS[22], players: P(1, 2, 3), scores })).toEqual({ 1: 62, 2: 98, 3: 0 });
  });

  it('라스베가스: 금액 동점이면 지폐 장수 많은 사람이 앞선다', () => {
    const scores = { money: col(42, 42, 29), tb_banknotes: { 1: '6', 2: '5' } };
    const res = run(23, scores);
    expect(placements(res)).toEqual({ 1: 1, 2: 2, 3: 3 });
    expect(parsed(res, 1).tb_banknotes).toBe(6);
    expect(parsed(res, 3)).not.toHaveProperty('tb_banknotes');
  });
  it('라스베가스: 장수를 안 적었거나 같으면 동순위', () => {
    expect(placements(run(23, { money: col(42, 42, 29) }))).toEqual({ 1: 1, 2: 1, 3: 3 });
    expect(placements(run(23, { money: col(42, 42, 29), tb_banknotes: { 1: '5', 2: '5' } }))).toEqual({ 1: 1, 2: 1, 3: 3 });
  });

  it('젝스님트: 라운드 합 53 / 68 / 41, 적은 사람이 1위', () => {
    const rounds = [col(12, 5, 10), col(9, 22, 7), col(18, 17, 11), col(14, 24, 13)];
    const roundTotals = sumRounds(rounds, P(1, 2, 3));
    expect(roundTotals).toEqual({ 1: 53, 2: 68, 3: 41 });
    const res = run(24, { _data: { all: JSON.stringify({ rounds }) } }, { roundTotals });
    expect(placements(res)).toEqual({ 3: 1, 1: 2, 2: 3 });
  });
  it('젝스님트: 아무 라운드도 안 적으면 저장하지 않는다', () => {
    expect(run(24, {}, { roundTotals: { 1: 0, 2: 0, 3: 0 } })).toEqual({ error: 'scoresRequired' });
  });

  it('로스트 시티: 판 점수는 마이너스도 더한다 (94 / 61)', () => {
    const players = P(1, 2);
    const scores = { game1: { 1: '18', 2: '53' }, game2: { 1: '41', 2: '-12' }, game3: { 1: '35', 2: '20' } };
    expect(computeTotals({ schema: SCORE_SCHEMAS[25], players, scores })).toEqual({ 1: 94, 2: 61 });
  });

  it('버건디의 성: 일꾼 2장당 1점, 동점이면 빈 칸 적은 사람 (187 / 196 / 196)', () => {
    const scores = {
      track: col(168, 182, 175), goods: col(3, 1, 0), silver: col(2, 4, 1), workers: col(5, 2, 3), knowledge: col(12, 8, 19),
      tb_empty: { 2: '3', 3: '1' },
    };
    expect(computeTotals({ schema: SCORE_SCHEMAS[26], players: P(1, 2, 3), scores })).toEqual({ 1: 187, 2: 196, 3: 196 });
    expect(placements(run(26, scores))).toEqual({ 3: 1, 2: 2, 1: 3 });
  });
  it('버건디의 성: 빈 칸도 같으면 차례가 늦은 사람', () => {
    const scores = { track: col(100, 100, 50), tb_empty: { 1: '2', 2: '2' }, tb_turn: { 1: '1', 2: '3' } };
    expect(placements(run(26, scores))).toEqual({ 2: 1, 1: 2, 3: 3 });
  });
});

// ── 2026-12 새 점수판 2차 — 조사 파일 예시 점수 그대로 ──
describe('새 점수판 2차 6종', () => {
  const run = (id, scores, extra = {}) => buildParticipants({ ...base, schema: SCORE_SCHEMAS[id], players: P(1, 2, 3), scores, ...extra });
  const totalsOf = (id, scores, players = P(1, 2, 3)) => computeTotals({ schema: SCORE_SCHEMAS[id], players, scores });
  const col = (a, b, c) => ({ 1: String(a), 2: String(b), 3: String(c) });

  it('윙스팬: 78 / 84 / 84, 동점이면 남은 먹이가 많은 사람', () => {
    const scores = {
      birds: col(38, 42, 45), bonus: col(7, 4, 9), goals: col(10, 13, 8), eggs: col(14, 17, 12), food: col(4, 2, 7), tucked: col(5, 6, 3),
      tb_food: { 2: '1', 3: '3' },
    };
    expect(totalsOf(27, scores)).toEqual({ 1: 78, 2: 84, 3: 84 });
    expect(placements(run(27, scores))).toEqual({ 3: 1, 2: 2, 1: 3 });
  });
  it('카르카손: 82 / 76 / 77, 동점 규칙이 없어 동순위', () => {
    const scores = { track: col(62, 71, 48), unfinished: col(8, 5, 11), fields: col(12, 0, 18) };
    expect(totalsOf(28, scores)).toEqual({ 1: 82, 2: 76, 3: 77 });
    expect(placements(run(28, scores))).toEqual({ 1: 1, 3: 2, 2: 3 });
    expect(placements(run(28, { track: col(80, 80, 50) }))).toEqual({ 1: 1, 2: 1, 3: 3 });
  });
  it('하모니즈: 100 / 108 / 103, 동점이면 동물 큐브가 많은 사람', () => {
    const scores = { trees: col(18, 10, 22), mountains: col(14, 7, 11), fields: col(10, 15, 5), buildings: col(5, 10, 0), water: col(11, 15, 8), animals: col(42, 51, 57) };
    expect(totalsOf(29, scores)).toEqual({ 1: 100, 2: 108, 3: 103 });
    expect(placements(run(29, scores))).toEqual({ 2: 1, 3: 2, 1: 3 });
    expect(placements(run(29, { animals: col(50, 50, 10), tb_cubes: { 1: '8', 2: '9' } }))).toEqual({ 2: 1, 1: 2, 3: 3 });
  });
  it('커피 러시: 11 / 11 / 7, 동점이면 완료한 주문으로 자동 판정', () => {
    const scores = { orders: col(9, 7, 8), upgrades: col(2, 3, 1), penalties: col(2, 2, 3) };
    expect(totalsOf(30, scores)).toEqual({ 1: 11, 2: 11, 3: 7 });
    const res = run(30, scores);
    expect(placements(res)).toEqual({ 1: 1, 2: 2, 3: 3 });
    // 자동 판정은 점수 칸을 다시 읽으므로 따로 저장하지 않는다
    expect(parsed(res, 1)).toEqual({ orders: '9', upgrades: '2', penalties: '2' });
  });
  it('커피 러시: 주문까지 같을 때만 러시 토큰을 묻는다', () => {
    const scores = { orders: col(8, 8, 5), upgrades: col(1, 1, 0), penalties: col(0, 0, 0) };
    const totals = totalsOf(30, scores);
    const tied = (s) => stillTied(P(1, 2, 3), totalsOf(30, s), tiebreaksOf(SCORE_SCHEMAS[30], s), 1).map(p => p.memberId);
    expect(totals).toEqual({ 1: 10, 2: 10, 3: 5 });
    expect(tied(scores)).toEqual([1, 2]);
    expect(tied({ orders: col(9, 7, 8), upgrades: col(2, 3, 1), penalties: col(2, 2, 3) })).toEqual([]);
    expect(placements(run(30, { ...scores, tb_rush: { 1: '1', 2: '4' } }))).toEqual({ 2: 1, 1: 2, 3: 3 });
  });
  it('커피 러시 겨울: 26 / 26 / 18, 동점이면 좋아요로 자동 판정', () => {
    const scores = { likes: col(9, 7, 8), upgrades: col(2, 3, 1), penalties: col(2, 3, 3) };
    expect(totalsOf(31, scores)).toEqual({ 1: 26, 2: 26, 3: 18 });
    expect(placements(run(31, scores))).toEqual({ 1: 1, 2: 2, 3: 3 });
  });

  describe('7원더스 대결', () => {
    const players = P(1, 2);
    const two = (a, b) => ({ 1: String(a), 2: String(b) });
    const scores = {
      civilian: two(17, 21), scientific: two(6, 3), commercial: two(3, 6), guilds: two(5, 0),
      wonders: two(9, 12), progress: two(4, 0), coins: two(8, 11), military: two(5, 0),
    };
    it('점수 승리: 동전 3개당 1점 (51 / 45)', () => {
      expect(totalsOf(32, scores, players)).toEqual({ 1: 51, 2: 45 });
      expect(placements(run(32, scores, { players }))).toEqual({ 1: 1, 2: 2 });
      expect(placements(run(32, scores, { players, duelWinCondition: 'civilian' }))).toEqual({ 1: 1, 2: 2 });
    });
    it('동점이면 시민 건물 점수가 높은 사람, 그것도 같으면 동순위', () => {
      expect(placements(run(32, { civilian: two(10, 12), wonders: two(5, 3) }, { players }))).toEqual({ 2: 1, 1: 2 });
      expect(placements(run(32, { civilian: two(10, 10), wonders: two(3, 3) }, { players }))).toEqual({ 1: 1, 2: 1 });
    });
    it('군사·과학 승리: 적어 둔 점수와 상관없이 고른 승자가 1위, 점수는 저장하지 않는다', () => {
      for (const duelWinCondition of ['military', 'science']) {
        expect(run(32, scores, { players, duelWinCondition })).toEqual({ error: 'winnerRequired' });
        const res = run(32, scores, { players, duelWinCondition, duelWinnerId: 2 });
        expect(placements(res)).toEqual({ 2: 1, 1: 2 });
        expect(parsed(res, 2)).toEqual({ win_condition: duelWinCondition, won: true });
      }
    });
  });
});

describe('동점 판정 상자', () => {
  const players = P(1, 2, 3);
  const tbs = (empty, turn = {}) => tiebreaksOf(SCORE_SCHEMAS[26], { tb_empty: empty, tb_turn: turn });

  it('합계가 같은 사람만, 0점끼리는 빼고 보인다', () => {
    expect(stillTied(players, { 1: 0, 2: 0, 3: 10 }, tbs({}), 0)).toEqual([]);
    expect(stillTied(players, { 1: 196, 2: 196, 3: 187 }, tbs({}), 0).map(p => p.memberId)).toEqual([1, 2]);
  });
  it('첫 판정이 같아야 두 번째 판정 상자가 나온다', () => {
    const totals = { 1: 196, 2: 196, 3: 187 };
    expect(stillTied(players, totals, tbs({ 1: '3', 2: '1' }), 1)).toEqual([]);
    expect(stillTied(players, totals, tbs({ 1: '2', 2: '2' }), 1).map(p => p.memberId)).toEqual([1, 2]);
  });
  it('배너 문구: 판정으로 1위가 갈렸을 때만', () => {
    const totals = { 1: 196, 2: 196, 3: 187 };
    expect(tieWinNote(2, players, totals, tbs({ 1: '3', 2: '1' }), 'ko')).toBe('빈 칸 1개로');
    expect(tieWinNote(2, players, totals, tbs({ 1: '2', 2: '2' }, { 1: '1', 2: '3' }), 'ko')).toBe('차례 3번째로');
    expect(tieWinNote(3, players, { 1: 1, 2: 2, 3: 9 }, tbs({}), 'ko')).toBeNull();
  });
});
