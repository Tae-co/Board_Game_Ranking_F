// 젝스님트 (Amigo) — 라운드마다 가져온 소머리(벌점)를 쌓고, 누군가 66 이상이 되면 끝. 가장 적은 사람이 승리.
// 조사: docs/reference/boardgames/6-nimmt.md
export const NIMMT_END_SCORE = 66;

// 받침이 있으면 '이', 없으면 '가' (한글이 아닌 이름은 '가')
const withSubject = (name) => {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  return `${name}${code >= 0 && code <= 11171 && code % 28 !== 0 ? '이' : '가'}`;
};

/** 66점 이상인 사람이 있으면 게임 끝 안내. 점수판 아래(ScoreSheet)에 그려진다 */
const endNotice = (players, totals, t) => {
  const over = players.filter(p => (totals[p.memberId] ?? 0) >= NIMMT_END_SCORE);
  if (!over.length) return null;
  const names = over.map(p => p.nickname).join(', ');
  return {
    title: t('scoreSheet', 'nimmtGameOver').replace('{name}', withSubject(names)),
    desc: t('scoreSheet', 'nimmtGameOverDesc'),
  };
};

export const sixNimmtSchema = {
  name: '6 NIMMT!',
  type: 'sixnimmt',
  lowestWins: true,
  endNotice,
};

/** rounds: [{ [memberId]: 소머리 수 }] → 사람별 누적 */
export const sumRounds = (rounds, players) => Object.fromEntries(players.map(p => [
  p.memberId,
  rounds.reduce((sum, r) => sum + (Number(r[p.memberId]) || 0), 0),
]));

