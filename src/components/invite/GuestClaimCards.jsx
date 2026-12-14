import { useEffect, useState } from 'react';
import { V } from '../../utils/cssUtils';
import ConfirmDialog, { ConfirmDesc } from '../shared/ConfirmDialog';
import { errorTextStyle } from './guestSheetStyles';
import { getDismissedGuestClaimId, dismissGuestClaim } from '../../utils/storage';
import { fillCount } from '../../utils/fillCount';
import { guestScore } from '../../utils/guestScore';
import { BottomSheet } from './GuestAddSheet';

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
  const [dismissedId, setDismissedId] = useState(() => getDismissedGuestClaimId());
  if (mine?.status === 'PENDING') {
    return (
      <div style={cardStyle}>
        <b style={{ fontSize: 14, color: V('--th-text') }}>{t('guest', 'requestedTitle').replace('{name}', mine.guestName)}</b>
        <p style={{ margin: 0, fontSize: 12, color: V('--th-text-sub'), lineHeight: 1.6 }}>
          {fill(t('guest', 'requestedDesc'), mine)}
        </p>
      </div>
    );
  }
  // 거절됐어도 그 게스트가 이미 다른 사람에게 넘어갔으면 다시 고를 게 없을 수 있다 — 목록이 남았을 때만 보여 준다
  // 닫으면 그 요청은 다시 안 띄운다 (QA guest-player 6)
  if (mine?.status === 'REJECTED' && guests.length > 0 && mine.claimId !== dismissedId) {
    const dismiss = () => { dismissGuestClaim(mine.claimId); setDismissedId(mine.claimId); };
    return (
      <div style={{ ...cardStyle, borderColor: '#dc2626', backgroundColor: V('--th-card') }}>
        <b style={{ fontSize: 13, color: '#dc2626' }}>{t('guest', 'rejected').replace('{name}', mine.guestName)}</b>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={dismiss} style={smallButton(false)}>{t('guest', 'close')}</button>
          <button onClick={onOpenSheet} style={smallButton(true)}>{t('guest', 'rejectedAction')}</button>
        </div>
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

function fill(text, claim) {
  return fillCount(text
    .replaceAll('{guest}', claim.guestName)
    .replaceAll('{requester}', claim.requesterNickname ?? '')
    .replaceAll('{score}', guestScore(claim)), claim.matchCount);
}

// 승인할 수 없는 이유를 보여 준다. 요청 뒤에 요청자가 게임방을 나갔거나 이 게임방에서 한 판을 했을 수 있다 (QA guest-player 5)
const failureKey = (code) => {
  if (code === 'TARGET_NOT_ROOM_MEMBER') return 'claimFailedLeft';
  if (code === 'GUEST_CLAIM_ALREADY_PLAYED') return 'claimFailedPlayed';
  if (code === 'GUEST_CLAIM_ALREADY_DECIDED') return 'claimFailedDecided';
  return 'saveFailed';
};

const twoButtons = (busy, onReject, onApprove, t, padding) => (
  <div style={{ display: 'flex', gap: 8 }}>
    <button disabled={busy} onClick={onReject} style={{ ...smallButton(false), padding }}>{t('guest', 'reject')}</button>
    <button disabled={busy} onClick={onApprove} style={{ ...smallButton(true), padding }}>{t('guest', 'approve')}</button>
  </div>
);

/**
 * 커뮤니티 어드민 쪽. 요청 1건이면 카드 하나(Yuna-GuestPlayer-4), 2건 이상이면 요약 카드 → 바텀 시트 목록(-6).
 * 거절은 바로, 승인은 되돌릴 수 없어 확인 팝업을 거친다. 시트는 처리해도 열린 채, 마지막 건을 처리하면 닫힌다.
 * sheetOpen은 부모가 들고 있다 (시트가 열린 동안 토스트를 위로 올리고 당겨서 새로고침을 막으려고)
 */
export const GuestClaimRequestCards = ({
  claims, onApprove, onReject, onFailed, busy, onApproved, sheetOpen, onSheetOpenChange, t,
}) => {
  const [confirming, setConfirming] = useState(null);
  const [error, setError] = useState(null); // { claimId, text }

  useEffect(() => {
    if (sheetOpen && claims.length === 0) onSheetOpenChange(false);
  }, [sheetOpen, claims.length, onSheetOpenChange]);

  const act = async (claim, fn) => {
    setError(null);
    try {
      await fn(claim);
      return true;
    } catch (err) {
      const key = failureKey(err?.response?.data?.code);
      setError({ claimId: claim.claimId, text: fill(t('guest', key), claim) });
      if (key === 'claimFailedDecided') onFailed?.();
      return false;
    }
  };
  const errorFor = (c) => error?.claimId === c.claimId && <p style={{ ...errorTextStyle, margin: 0 }}>{error.text}</p>;

  return (
    <>
      {claims.length === 1 && claims.map(c => (
        <div key={c.claimId} style={{ ...cardStyle, backgroundColor: V('--th-card') }}>
          <small style={{ fontSize: 11, fontWeight: 700, color: V('--th-primary') }}>{t('guest', 'requestLabel')}</small>
          <b style={{ fontSize: 14, lineHeight: 1.5, color: V('--th-text') }}>{fill(t('guest', 'requestTitle'), c)}</b>
          <p style={{ margin: 0, fontSize: 12, color: V('--th-text-sub') }}>{t('guest', 'requestDesc')}</p>
          {errorFor(c)}
          {twoButtons(busy, () => act(c, onReject), () => setConfirming(c), t)}
        </div>
      ))}
      {claims.length >= 2 && (
        <button
          onClick={() => onSheetOpenChange(true)}
          style={{
            ...cardStyle, backgroundColor: V('--th-card'), flexDirection: 'row', alignItems: 'center', gap: 10,
            width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit',
          }}
        >
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <small style={{ fontSize: 11, fontWeight: 700, color: V('--th-primary') }}>
              {fillCount(t('guest', 'requestsTitle'), claims.length)}
            </small>
            <b style={{ fontSize: 14, color: V('--th-text') }}>
              {fillCount(fill(t('guest', 'requestsSummary'), claims[0]), claims.length - 1, '{m}')}
            </b>
            <span style={{ fontSize: 12, color: V('--th-text-sub') }}>{t('guest', 'requestsHint')}</span>
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: V('--th-primary') }}>›</span>
        </button>
      )}
      {sheetOpen && claims.length > 0 && (
        <BottomSheet onClose={() => onSheetOpenChange(false)} busy={busy}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: V('--th-text') }}>
            {fillCount(t('guest', 'requestsTitle'), claims.length)}
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: V('--th-text-sub'), lineHeight: 1.55 }}>{t('guest', 'requestsSheetDesc')}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '50vh', overflowY: 'auto' }}>
            {claims.map(c => (
              <div key={c.claimId} style={{
                border: `1px solid var(--th-border)`, borderRadius: 14, padding: '12px 14px',
                display: 'flex', flexDirection: 'column', gap: 10,
              }}>
                <div>
                  <b style={{ fontSize: 14, color: V('--th-text') }}>{fill(t('guest', 'requestsItem'), c)}</b>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: V('--th-text-sub') }}>{fill(t('guest', 'requestsItemSub'), c)}</p>
                </div>
                {errorFor(c)}
                {twoButtons(busy, () => act(c, onReject), () => setConfirming(c), t, 9)}
              </div>
            ))}
          </div>
        </BottomSheet>
      )}
      {/* 이미 처리된 요청은 다시 받아 오면 카드가 빠지므로 문구를 카드 밖에 남긴다 (QA guest-player 9) */}
      {error && !claims.some(c => c.claimId === error.claimId) && (
        <div style={cardStyle}>
          <p style={{ ...errorTextStyle, margin: 0 }}>{error.text}</p>
          <button onClick={() => setError(null)} style={{ ...smallButton(false), flex: 'none' }}>{t('guest', 'close')}</button>
        </div>
      )}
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
