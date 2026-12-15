import { V } from '../../utils/cssUtils';
import { daysUntil, fill, minEndDate, SEASON_NAME_MAX } from '../../utils/seasonUtils';

const labelStyle = {
  fontSize: '11px', fontWeight: '700', color: V('--th-text-sub'),
  letterSpacing: '0.08em', marginBottom: '10px', display: 'flex',
  justifyContent: 'space-between', alignItems: 'baseline',
};

// iOS WebView의 date 입력은 고유 폭이 있어 width:100%를 무시하고 카드 밖으로 튀어나온다 — 네이티브 모양을 끄고 최소 폭을 푼다.
const dateInputStyle = {
  display: 'block', minWidth: 0, WebkitAppearance: 'none', appearance: 'none', textAlign: 'left',
};

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: '12px',
  border: `1px solid ${V('--th-border')}`, backgroundColor: V('--th-card'),
  color: V('--th-text'), fontSize: '15px', fontWeight: '600', outline: 'none', boxSizing: 'border-box',
};

const errorBorder = { borderColor: V('--th-error') };

const msgStyle = { fontSize: '12px', fontWeight: '600', color: V('--th-error'), margin: '6px 0 0', lineHeight: 1.4 };

/**
 * 시즌 이름 + 종료일 입력 (plan-season-reset §22). 방 만들기와 호스트 시즌 수정에서 같이 쓴다.
 * 종료일은 내일 이후만 고를 수 있다 — 서버도 같은 규칙으로 막는다. 오늘·과거를 고르면 바로 안내하고,
 * 빈 칸 안내는 저장(만들기)을 눌러 본 뒤(showErrors)에만 보인다.
 * nameRef·endRef는 만들기 화면이 비어 있는 칸으로 커서를 옮길 때 쓴다.
 */
const SeasonFields = ({ name, setName, endDate, setEndDate, region, t, showErrors = false, nameRef, endRef }) => {
  const nameMissing = showErrors && !name.trim();
  const endMissing = showErrors && !endDate;
  const endTooEarly = !!endDate && endDate < minEndDate(region);
  const endMsg = endTooEarly ? t('season', 'seasonEndTooEarly') : endMissing ? t('season', 'seasonEndRequired') : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={labelStyle}>{t('season', 'seasonNameLabel')}</label>
        <input
          ref={nameRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, SEASON_NAME_MAX))}
          placeholder={t('season', 'seasonNamePlaceholder')}
          style={{ ...inputStyle, ...(nameMissing ? errorBorder : null) }}
        />
        {nameMissing && <p style={msgStyle}>{t('season', 'seasonNameRequired')}</p>}
      </div>
      <div>
        <label style={labelStyle}>
          <span>{t('season', 'seasonEndLabel')}</span>
          {endDate && !endMsg && (
            <span style={{ fontSize: '12px', fontWeight: '700', color: V('--th-primary'), letterSpacing: 0 }}>
              {fill(t('season', 'daysLeft'), { n: daysUntil(endDate, region) })}
            </span>
          )}
        </label>
        <input
          ref={endRef}
          type="date"
          value={endDate}
          min={minEndDate(region)}
          onChange={(e) => setEndDate(e.target.value)}
          style={{ ...inputStyle, ...dateInputStyle, ...(endMsg ? errorBorder : null) }}
        />
        {endMsg ? (
          <p style={msgStyle}>{endMsg}</p>
        ) : (
          <p style={{ fontSize: '11px', color: V('--th-text-sub'), margin: '6px 0 0', lineHeight: 1.5 }}>
            {t('season', 'seasonEndHint')}
          </p>
        )}
      </div>
    </div>
  );
};

export default SeasonFields;
