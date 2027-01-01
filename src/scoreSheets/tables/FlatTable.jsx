import ScoreCell from '../shared/ScoreCell';
import TotalRow from '../shared/TotalRow';
import { cl } from '../shared/scoreUtils';
import { categoryValue } from '../submitPayload';
import { V } from '../../utils/cssUtils';

// 자동 계산 칸(derived) — 입력하지 않고 값만 보여 준다. 0이면 흐리게
const DerivedCell = ({ cat, value }) => (
  <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, color: value > 0 ? cat.color : V('--th-text-sub') }}>
    {value > 0 ? `+${value}` : 0}
  </div>
);

const FlatTable = ({ schema, players, scores, totals, winnerId, handleChange, setScienceModal, t, lang, readOnly }) => (
  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 280 }}>
    <thead>
      <tr style={{ background: "var(--th-primary)" }}>
        <th style={{ padding: "10px 8px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#fff", width: 80 }}>{t('scoreSheet', 'category')}</th>
        {players.map(p => (
          <th key={p.memberId} style={{ padding: "10px 4px", textAlign: "center", fontSize: 12, fontWeight: 800, color: "#fff", minWidth: 64 }}>
            {p.nickname}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {schema.categories.map((cat, idx) => (
        <tr key={cat.key} style={{ background: idx % 2 === 0 ? "var(--th-card)" : "var(--th-bg)" }}>
          <td style={{ padding: "8px 4px 8px 8px", fontSize: 11, fontWeight: 700, color: "var(--th-text)", borderBottom: "1px solid var(--th-border)" }}>
            <span style={{ marginRight: 3 }}>{cat.icon}</span>
            <span style={{ color: cat.color }}>{cl(cat, lang)}</span>
            {cat.negative && !cat.allowNegative && <span style={{ fontSize: 9, color: "#ef4444", marginLeft: 2 }}>({t('scoreSheet', 'negative')})</span>}
            {cat.note && <div style={{ fontSize: 9, color: V('--th-text-sub'), marginTop: 2, fontWeight: 600 }}>{lang === 'en' && cat.noteEn ? cat.noteEn : cat.note}</div>}
          </td>
          {players.map(p => (
            <td key={p.memberId} style={{ padding: "4px 4px", textAlign: "center", borderBottom: "1px solid var(--th-border)" }}>
              {cat.derived
                ? <DerivedCell cat={cat} value={categoryValue(cat, scores, p.memberId)} />
                : <ScoreCell cat={cat} memberId={p.memberId} value={scores[cat.key]?.[p.memberId]} onChange={handleChange} onOpenScience={(id) => setScienceModal({ memberId: id })} readOnly={readOnly} />}
              {(cat.perPoint || cat.multiplier) && (
                <div style={{ fontSize: 11, fontWeight: 700, color: V('--th-text-sub'), marginTop: 2 }}>
                  {t('scoreSheet', 'perPointResult').replace('{n}', categoryValue(cat, scores, p.memberId))}
                </div>
              )}
            </td>
          ))}
        </tr>
      ))}
      <TotalRow players={players} totals={totals} winnerId={winnerId} t={t} />
    </tbody>
  </table>
);

export default FlatTable;
