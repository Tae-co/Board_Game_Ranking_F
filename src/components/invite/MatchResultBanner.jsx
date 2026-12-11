import { Share2, CheckCheck } from 'lucide-react';
import { V } from '../../utils/cssUtils';
import { formatChipDelta } from '../../utils/chipUtils';
import { fillCount } from '../../utils/fillCount';

const mute = 'var(--th-text-sub)';

// 0점은 진 게 아니다 — 빨강이 아니라 회색 ±0 (게스트가 낀 판·회원 1명 판·하한 500)
const changeColor = (change) => {
  if (change > 0) return '#16a34a';
  return change < 0 ? '#dc2626' : mute;
};

const changeText = (r, chip, t) => {
  if (r.guest) return t('guest', 'resultGuest');
  if (chip) return formatChipDelta(r.ratingChange);
  const rounded = Math.round(r.ratingChange);
  if (rounded === 0) return '±0';
  return `${rounded > 0 ? '+' : ''}${rounded}`;
};

/** 게스트마다 "○○ 님 초대하기". 쌓인 판 수는 게스트 목록에서 읽는다 (못 읽었으면 그 줄만 뺀다) */
const GuestInvites = ({ guests, guestsById, onInviteGuest, t }) => (
  <div style={{ borderTop: `1px solid var(--th-border)`, marginTop: 12, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
    {guests.map(r => {
      const guest = guestsById[r.memberId];
      if (!guest) return null;
      return (
        <div key={r.memberId} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: V('--th-text') }}>
            {fillCount(t('guest', 'resultPiled').replace('{name}', guest.name), guest.matchCount)}
          </p>
          <p style={{ margin: 0, fontSize: 11, color: mute, lineHeight: 1.5 }}>
            {t('guest', 'resultClaimHint').replace('{name}', guest.name)}
          </p>
          <button
            onClick={() => onInviteGuest(guest, 'result')}
            style={{
              padding: 12, borderRadius: 50, border: 'none', cursor: 'pointer',
              background: 'var(--th-primary)', color: '#fff', fontSize: 13, fontWeight: 900, fontFamily: 'inherit',
            }}
          >
            {t('guest', 'inviteGuest').replace('{name}', guest.name)}
          </button>
        </div>
      );
    })}
  </div>
);

/** 점수판 저장 직후 로비로 돌아왔을 때 보이는 이번 경기 점수 변화. 게스트가 끼었으면 안내와 게스트 초대 */
const MatchResultBanner = ({ matchResult, chip, copied, onShare, guestsById = {}, onInviteGuest, t }) => {
  const guests = matchResult.filter(r => r.guest);
  const anyRated = matchResult.some(r => r.rated !== false);
  return (
  <div style={{ marginBottom: 12 }}>
    <div style={{ borderRadius: 12, padding: 14, backgroundColor: V('--th-card'), border: `1px solid var(--th-primary)` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: V('--th-primary'), margin: 0 }}>🎮 {t('ranking', 'matchResult')}</p>
        <button
          onClick={onShare}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '5px 10px', borderRadius: 8,
            backgroundColor: 'color-mix(in srgb, var(--th-primary) 10%, transparent)',
            border: '1px solid var(--th-primary)', cursor: 'pointer',
          }}
        >
          {copied
            ? <CheckCheck size={13} color="#22c55e" />
            : <Share2 size={13} color="var(--th-primary)" />}
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--th-primary)' }}>
            {copied ? t('invite', 'shareCopied') : t('ranking', 'shareResult')}
          </span>
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {matchResult.map((r) => (
          <div key={r.memberId} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, backgroundColor: V('--th-bg') }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: V('--th-text') }}>{r.nickname}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: r.guest ? mute : changeColor(Math.round(r.ratingChange)) }}>
              {changeText(r, chip, t)}
            </span>
          </div>
        ))}
      </div>
      {guests.length > 0 && (
        <p style={{ margin: '10px 0 0', fontSize: 11, color: mute, lineHeight: 1.5 }}>
          {t('guest', anyRated ? 'resultNote' : 'resultSolo')}
        </p>
      )}
      {guests.length > 0 && onInviteGuest && (
        <GuestInvites guests={guests} guestsById={guestsById} onInviteGuest={onInviteGuest} t={t} />
      )}
    </div>
  </div>
  );
};

export default MatchResultBanner;
