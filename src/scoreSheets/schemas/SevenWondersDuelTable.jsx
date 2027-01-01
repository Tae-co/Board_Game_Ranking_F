import FlatTable from '../tables/FlatTable';
import { WinnerPicker } from '../tables/ConditionTable';
import { cl, instantWinOf } from '../shared/scoreUtils';
import { V } from '../../utils/cssUtils';

// 7원더스 대결 — 이긴 방식을 먼저 고르고, 점수 승리면 점수표 / 군사·과학 승리면 승자 선택
const SevenWondersDuelTable = (props) => {
  const { schema, players, duelWinCondition, setDuelWinCondition, duelWinnerId, setDuelWinnerId, t, lang, readOnly } = props;
  const instantWin = instantWinOf(schema, duelWinCondition);
  const selectedKey = instantWin?.key ?? 'civilian';
  return (
    <>
      <div style={{ padding: '16px 14px 14px' }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: V('--th-text-sub'), marginBottom: 10, letterSpacing: '0.05em' }}>{t('scoreSheet', 'howWin')}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {schema.winConditions.map(wc => {
            const isSelected = wc.key === selectedKey;
            return (
              <button
                key={wc.key}
                onClick={() => setDuelWinCondition(wc.key)}
                disabled={readOnly}
                aria-pressed={isSelected}
                style={{
                  padding: '12px 4px', borderRadius: 12, textAlign: 'center', cursor: readOnly ? 'default' : 'pointer',
                  background: isSelected ? wc.color : V('--th-card'),
                  border: `2px solid ${isSelected ? wc.color : V('--th-border')}`,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 800, color: isSelected ? '#fff' : V('--th-text') }}>{cl(wc, lang)}</div>
                <div style={{ fontSize: 10, marginTop: 3, color: isSelected ? 'rgba(255,255,255,0.85)' : V('--th-text-sub') }}>{lang === 'en' ? wc.descEn : wc.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
      {instantWin ? (
        <div style={{ padding: '6px 14px 18px' }}>
          <WinnerPicker players={players} duelWinnerId={duelWinnerId} setDuelWinnerId={setDuelWinnerId} t={t} readOnly={readOnly} />
        </div>
      ) : <FlatTable {...props} />}
    </>
  );
};

export default SevenWondersDuelTable;
