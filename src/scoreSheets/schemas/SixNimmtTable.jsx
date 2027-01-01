// 젝스님트 라운드 표 — 라운드마다 소머리 수를 적고 누적한다. 스키마·계산은 sixnimmt.js
import { useState, useEffect } from 'react';
import ScoreCell from '../shared/ScoreCell';
import { V } from '../../utils/cssUtils';
import { NIMMT_END_SCORE, sumRounds } from './sixnimmt';

const CELL_CAT = { color: '#6b7280', maxScore: 200 };

const readRounds = (scores) => {
  try { return JSON.parse(scores?._data?.all || '').rounds || [{}]; } catch { return [{}]; }
};

const SixNimmtTable = ({ players, handleChange, onTotalsChange, readOnly, scores, winnerId, t }) => {
  const [rounds, setRounds] = useState(() => readRounds(scores));
  const totals = sumRounds(rounds, players);

  useEffect(() => {
    onTotalsChange?.(totals);
    handleChange('_data', 'all', JSON.stringify({ rounds }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rounds]);

  const setCell = (roundIdx, memberId, value) => setRounds(prev => prev.map((r, i) => (i === roundIdx ? { ...r, [memberId]: value } : r)));

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 280 }}>
      <thead>
        <tr style={{ background: V('--th-primary') }}>
          <th style={{ padding: '10px 8px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#fff', width: 80 }}>{t('scoreSheet', 'round')}</th>
          {players.map(p => (
            <th key={p.memberId} style={{ padding: '10px 4px', textAlign: 'center', fontSize: 12, fontWeight: 800, color: '#fff', minWidth: 64 }}>{p.nickname}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rounds.map((r, i) => (
          <tr key={i} style={{ background: i % 2 === 0 ? V('--th-card') : V('--th-bg') }}>
            <td style={{ padding: '8px 4px 8px 8px', fontSize: 11, fontWeight: 700, color: V('--th-text'), borderBottom: `1px solid ${V('--th-border')}` }}>
              {t('scoreSheet', 'nimmtRound').replace('{n}', i + 1)}
            </td>
            {players.map(p => (
              <td key={p.memberId} style={{ padding: 4, textAlign: 'center', borderBottom: `1px solid ${V('--th-border')}` }}>
                <ScoreCell cat={{ ...CELL_CAT, key: `r${i}` }} memberId={p.memberId} value={r[p.memberId]} onChange={(_, id, v) => setCell(i, id, v)} readOnly={readOnly} />
              </td>
            ))}
          </tr>
        ))}
        {!readOnly && (
          <tr style={{ background: V('--th-card') }}>
            <td colSpan={players.length + 1} style={{ padding: 8, borderBottom: `1px solid ${V('--th-border')}` }}>
              <button
                onClick={() => setRounds(prev => [...prev, {}])}
                style={{ width: '100%', height: 44, borderRadius: 10, border: `2px dashed ${V('--th-border')}`, background: 'transparent', color: V('--th-primary'), fontSize: 13, fontWeight: 800, fontFamily: 'inherit', cursor: 'pointer' }}
              >
                {t('scoreSheet', 'addRound')}
              </button>
            </td>
          </tr>
        )}
        <tr style={{ background: V('--th-primary') }}>
          <td style={{ padding: '10px 8px', fontWeight: 900, color: '#fff', fontSize: 13 }}>{t('scoreSheet', 'nimmtTotal')}</td>
          {players.map(p => {
            const v = totals[p.memberId];
            const color = p.memberId === winnerId && v > 0 ? '#FFD700' : v >= NIMMT_END_SCORE ? '#FCA5A5' : '#fff';
            return <td key={p.memberId} style={{ padding: '10px 4px', textAlign: 'center', fontWeight: 900, fontSize: 18, color }}>{v}</td>;
          })}
        </tr>
      </tbody>
    </table>
  );
};

export default SixNimmtTable;
