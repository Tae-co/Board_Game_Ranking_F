import { useState } from 'react';
import { V } from '../../utils/cssUtils';
import { formatDate } from '../../utils/dateUtils';
import { GuestAvatar } from './GuestSection';
import { guestScore } from '../../utils/guestScore';
import { BottomSheet } from './GuestAddSheet';
import { sheetButtonStyle, errorTextStyle } from './guestSheetStyles';
import { fillCount } from '../../utils/fillCount';

/**
 * "어느 기록이 내 거예요?" — 게스트 하나를 골라 이어받기를 요청한다. 다른 사람이 요청 중인 게스트는 못 고른다.
 * 승인 전에는 아무 기록도 안 바뀐다 (어드민이 같은 게임방 화면에서 승인). 승인되면 그 게스트 자리의 점수·판이 그대로 내 것
 */
const GuestClaimSheet = ({ guests, onClose, onRequest, busy, communityTimezone, t }) => {
  const [pickedId, setPickedId] = useState(null);
  const [error, setError] = useState(null);
  const picked = guests.find(g => g.guestId === pickedId);

  const submit = async () => {
    if (!picked || busy) return;
    try {
      await onRequest(picked);
    } catch (err) {
      const code = err?.response?.data?.code;
      setError(code === 'GUEST_CLAIM_ALREADY_PLAYED'
        ? t('guest', 'alreadyPlayed')
        : code === 'GUEST_CLAIM_PENDING' ? t('guest', 'sheetPending') : t('guest', 'saveFailed'));
    }
  };

  return (
    <BottomSheet onClose={onClose} busy={busy}>
      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: V('--th-text') }}>{t('guest', 'sheetTitle')}</h3>
      <p style={{ margin: 0, fontSize: 13, color: V('--th-text-sub'), lineHeight: 1.55 }}>{t('guest', 'sheetDesc')}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '40vh', overflowY: 'auto' }}>
        {guests.map(g => {
          const on = g.guestId === pickedId;
          const off = g.claimPending;
          const sub = off ? t('guest', 'sheetPending')
            : g.lastPlayedAt
              ? fillCount(t('guest', 'sheetItem'), g.matchCount)
                .replace('{score}', guestScore(g))
                .replace('{date}', formatDate(g.lastPlayedAt, communityTimezone))
              : t('guest', 'sheetItemNone');
          return (
            <button
              key={g.guestId}
              disabled={off}
              onClick={() => { setPickedId(g.guestId); setError(null); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, textAlign: 'left',
                backgroundColor: on ? 'color-mix(in srgb, var(--th-primary) 10%, transparent)' : V('--th-bg'),
                border: `1px solid ${on ? 'var(--th-primary)' : 'var(--th-border)'}`,
                opacity: off ? 0.5 : 1, cursor: off ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              }}
            >
              <span style={{
                width: 18, height: 18, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box',
                border: `${on ? 5 : 2}px solid ${on ? 'var(--th-primary)' : 'var(--th-border)'}`,
              }} />
              <GuestAvatar name={g.name} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: V('--th-text') }}>{g.name}</span>
                <span style={{ display: 'block', fontSize: 10, color: V('--th-text-sub') }}>{sub}</span>
              </span>
            </button>
          );
        })}
      </div>
      {error && <p style={errorTextStyle}>{error}</p>}
      <button onClick={submit} disabled={!picked || busy} style={sheetButtonStyle(!picked || busy)}>
        {picked ? t('guest', 'sheetButton').replace('{name}', picked.name) : t('guest', 'sheetPick')}
      </button>
    </BottomSheet>
  );
};

export default GuestClaimSheet;
