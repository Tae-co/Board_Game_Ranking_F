import { useState } from 'react';
import { V } from '../../utils/cssUtils';
import ConfirmDialog, { ConfirmDesc } from '../shared/ConfirmDialog';
import { errorTextStyle } from './guestSheetStyles';

const cardStyle = {
  borderRadius: 16, padding: '14px 16px', marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8,
  backgroundColor: 'color-mix(in srgb, var(--th-primary) 8%, var(--th-card))', border: `1px solid var(--th-primary)`,
};
const smallButton = (filled) => ({
  flex: 1, padding: 11, borderRadius: 50, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
  border: filled ? 'none' : `1px solid var(--th-border)`,
  background: filled ? 'var(--th-primary)' : 'var(--th-card)', color: filled ? '#fff' : 'var(--th-text)',
});

/**
 * 이어받기 요청자 쪽 카드. 내 요청이 대기 중이면 "요청했어요", 거절됐으면 "거절됐어요",
 * 이 게임방에서 한 판도 안 한 멤버면 "가입 전에 같이 한 판이 있나요?".
 */
export const GuestClaimStatusCard = ({ mine, guests, showAsk, onOpenSheet, t }) => {
  if (mine?.status === 'PENDING') {
    return (
      <div style={cardStyle}>
        <b style={{ fontSize: 14, color: V('--th-text') }}>{t('guest', 'requestedTitle').replace('{name}', mine.guestName)}</b>
        <p style={{ margin: 0, fontSize: 12, color: V('--th-text-sub'), lineHeight: 1.6 }}>
          {t('guest', 'requestedDesc').replace('{n}', mine.matchCount)}
        </p>
      </div>
    );
  }
  // 거절됐어도 그 게스트가 이미 다른 사람에게 넘어갔으면 다시 고를 게 없을 수 있다 — 목록이 남았을 때만 보여 준다
  if (mine?.status === 'REJECTED' && guests.length > 0) {
    return (
      <div style={{ ...cardStyle, borderColor: '#dc2626', backgroundColor: V('--th-card') }}>
        <b style={{ fontSize: 13, color: '#dc2626' }}>{t('guest', 'rejected').replace('{name}', mine.guestName)}</b>
        <button onClick={onOpenSheet} style={{ ...smallButton(false), flex: 'none' }}>{t('guest', 'rejectedAction')}</button>
      </div>
    );
  }
  if (!showAsk || guests.length === 0) return null;
  return (
    <div style={cardStyle}>
      <b style={{ fontSize: 14, color: V('--th-text') }}>{t('guest', 'askTitle')}</b>
      <p style={{ margin: 0, fontSize: 12, color: V('--th-text-sub'), lineHeight: 1.6 }}>{t('guest', 'askDesc')}</p>
      <button onClick={onOpenSheet} style={{ ...smallButton(true), flex: 'none' }}>{t('guest', 'claimLink')}</button>
    </div>
  );
};

const fill = (text, claim) => text
  .replaceAll('{guest}', claim.guestName)
  .replaceAll('{requester}', claim.requesterNickname ?? '')
  .replaceAll('{n}', claim.matchCount);

/** 커뮤니티 어드민 쪽: 대기 요청마다 카드. 거절은 바로, 승인은 되돌릴 수 없어 확인 팝업을 거친다 */
export const GuestClaimRequestCards = ({ claims, onApprove, onReject, busy, onApproved, t }) => {
  const [confirming, setConfirming] = useState(null);
  const [error, setError] = useState(null); // { claimId, text }

  const act = async (claim, fn) => {
    setError(null);
    try {
      await fn(claim);
      return true;
    } catch {
      setError({ claimId: claim.claimId, text: t('guest', 'saveFailed') });
      return false;
    }
  };

  return (
    <>
      {claims.map(c => (
        <div key={c.claimId} style={cardStyle}>
          <small style={{ fontSize: 11, fontWeight: 700, color: V('--th-primary') }}>{t('guest', 'requestLabel')}</small>
          <b style={{ fontSize: 14, color: V('--th-text') }}>{fill(t('guest', 'requestTitle'), c)}</b>
          <p style={{ margin: 0, fontSize: 12, color: V('--th-text-sub') }}>{fill(t('guest', 'requestDesc'), c)}</p>
          {error?.claimId === c.claimId && <p style={{ ...errorTextStyle, margin: 0 }}>{error.text}</p>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button disabled={busy} onClick={() => act(c, onReject)} style={smallButton(false)}>{t('guest', 'reject')}</button>
            <button disabled={busy} onClick={() => setConfirming(c)} style={smallButton(true)}>{t('guest', 'approve')}</button>
          </div>
        </div>
      ))}
      {confirming && (
        <ConfirmDialog
          title={fill(t('guest', 'confirmTitle'), confirming)}
          cancelText={t('guest', 'cancel')}
          confirmText={t('guest', 'approve')}
          confirmColor="var(--th-primary)"
          busy={busy}
          onClose={() => setConfirming(null)}
          onConfirm={async () => {
            const claim = confirming;
            const ok = await act(claim, onApprove);
            setConfirming(null);
            if (ok) onApproved?.(claim);
          }}
        >
          <ConfirmDesc>{fill(t('guest', 'confirmDesc'), confirming)}</ConfirmDesc>
        </ConfirmDialog>
      )}
    </>
  );
};
