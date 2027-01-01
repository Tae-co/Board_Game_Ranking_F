import ScoreCell from './ScoreCell';
import { cl } from './scoreUtils';
import { V } from '../../utils/cssUtils';
import { stillTied } from './tieBreak';

const GOLD = '#ca8a04';

/** 이 판정에서 같은 동점 묶음 안의 다른 사람보다 확실히 앞서면 true ("승" 표시) */
const winsAt = (p, group, totals, tb) => {
  const mine = tb.values[p.memberId];
  const rivals = group.filter(q => q.memberId !== p.memberId && totals[q.memberId] === totals[p.memberId]);
  return mine != null && rivals.length > 0 && rivals.every(q => {
    const v = tb.values[q.memberId];
    return v != null && (tb.lowerWins ? mine < v : mine > v);
  });
};

/**
 * 동점 판정 입력. 합계가 같은 사람이 생기면 나타나고, 동점자만 판정 값(지폐 장수, 빈 칸 수 등)을 적는다.
 * 첫 판정으로도 같으면 다음 판정 상자가 이어서 나온다. 입력값은 합계에 더하지 않고 순위에만 쓴다.
 */
const TieBreakBox = ({ tiebreaks, players, totals, scores, handleChange, t, lang, readOnly }) => (
  <>
    {tiebreaks.map((tb, level) => {
      if (tb.from) return null; // 점수 칸으로 자동 비교 — 따로 적을 게 없다
      const group = stillTied(players, totals, tiebreaks, level);
      if (group.length < 2) return null;
      const en = lang === 'en';
      return (
        <div key={tb.key} style={{ margin: '12px 16px 0', padding: '12px 14px', borderRadius: 14, background: V('--th-card'), border: `2px solid ${GOLD}` }}>
          <div style={{ fontSize: 13, fontWeight: 900, color: GOLD }}>{`⚖️ ${t('scoreSheet', 'tieBreakTitle')}${cl(tb, lang)}`}</div>
          <div style={{ fontSize: 12, color: V('--th-text-sub'), marginTop: 2, lineHeight: 1.45 }}>{en && tb.ruleEn ? tb.ruleEn : tb.rule}</div>
          {group.map(p => (
            <div key={p.memberId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 800, color: V('--th-text') }}>
                {p.nickname}
                {winsAt(p, group, totals, tb) && <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 800, color: GOLD }}>{t('scoreSheet', 'tieBreakWin')}</span>}
              </span>
              <ScoreCell cat={{ key: tb.key, color: GOLD, maxScore: tb.maxScore }} memberId={p.memberId} value={scores[tb.key]?.[p.memberId]} onChange={handleChange} readOnly={readOnly} />
            </div>
          ))}
          {tb.foot && <div style={{ fontSize: 11, color: V('--th-text-sub'), marginTop: 4, lineHeight: 1.45 }}>{en && tb.footEn ? tb.footEn : tb.foot}</div>}
        </div>
      );
    })}
  </>
);

export default TieBreakBox;

