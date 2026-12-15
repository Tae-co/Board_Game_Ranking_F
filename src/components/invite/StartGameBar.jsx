import { Play, UserPlus, Check } from 'lucide-react';
import { V } from '../../utils/cssUtils';
import { practiceRing } from '../practice/practiceRing';

const gradientButton = {
  width: '100%', padding: '15px', borderRadius: '50px',
  cursor: 'pointer',
  background: 'linear-gradient(135deg, #6B5CE7 0%, #7B8FF5 100%)',
  border: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
  boxShadow: '0 4px 16px rgba(107, 92, 231, 0.4)',
};

const whiteLabel = { fontWeight: '700', fontSize: '15px', color: '#FFFFFF' };

// 커뮤니티에 나 혼자일 때: 안내 문구 + 친구 초대하기
// inviteHint: 게스트를 쓸 수 있는 게임방이면 "게스트를 고르면 바로 시작할 수 있어요"
const InviteFriendsButton = ({ onInvite, inviteCopied, inviteHint, t }) => (
  <>
    <p style={{ margin: '0 0 8px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: V('--th-text-sub') }}>
      {inviteHint ?? t('invite', 'inviteFriendsHint')}
    </p>
    <button onClick={onInvite} style={gradientButton}>
      {inviteCopied
        ? <Check style={{ color: '#FFFFFF', width: 18, height: 18 }} strokeWidth={3} />
        : <UserPlus style={{ color: '#FFFFFF', width: 18, height: 18 }} />}
      <span style={whiteLabel}>
        {t('invite', inviteCopied ? 'inviteFriendsCopied' : 'inviteFriends')}
      </span>
    </button>
  </>
);

const JoinRoomButton = ({ onJoin, isJoining, joinDisabled, t }) => (
  <button
    onClick={onJoin}
    disabled={joinDisabled}
    style={{
      width: '100%', padding: '15px', borderRadius: '50px',
      cursor: isJoining ? 'not-allowed' : 'pointer',
      background: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)',
      border: 'none',
      opacity: isJoining ? 0.7 : 1,
      boxShadow: '0 4px 16px rgba(34, 197, 94, 0.4)',
    }}
  >
    <span style={whiteLabel}>
      {isJoining ? '...' : t('invite', 'joinRoom')}
    </span>
  </button>
);

const startBackground = (canStart, overMax) => {
  if (canStart) return 'linear-gradient(135deg, #6B5CE7 0%, #7B8FF5 100%)';
  return overMax ? '#ef4444' : V('--th-border');
};

const StartMatchButton = ({ onStart, canStart, overMax, label, highlight }) => (
  <button
    onClick={onStart}
    style={{
      width: '100%', padding: '15px', borderRadius: '50px',
      cursor: 'pointer',
      background: startBackground(canStart, overMax),
      border: 'none',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
      boxShadow: canStart ? '0 4px 16px rgba(107, 92, 231, 0.4)' : 'none',
      transition: 'all 0.2s',
      ...practiceRing(highlight, { pulse: true }),
    }}
  >
    {canStart && <Play style={{ color: '#FFFFFF', width: 18, height: 18, fill: '#FFFFFF' }} />}
    <span style={whiteLabel}>
      {label}
    </span>
  </button>
);

const renderBarButton = ({ isMember, onInvite, ...props }) => {
  if (isMember && onInvite) return <InviteFriendsButton onInvite={onInvite} {...props} />;
  if (!isMember) return <JoinRoomButton {...props} />;
  return <StartMatchButton {...props} />;
};

/**
 * 화면 아래 고정 버튼. 멤버면 게임 시작, 아직 참가하지 않았으면 같은 자리에 참가하기.
 * 커뮤니티에 나 혼자면(onInvite) 고를 사람이 없으니 같은 자리에 친구 초대하기.
 * 라벨은 버튼이 실제로 할 수 있는 일만 말해야 한다 — '시작'이라 써 놓고 안 눌리면 사용자가 막힌다.
 */
const StartGameBar = ({ highlight = false, inviteCopied = false, ...props }) => (
  <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: props.onInvite ? V('--th-bg') : undefined }}>
    <div style={{ maxWidth: 390, margin: '0 auto', padding: '10px 20px calc(28px + env(safe-area-inset-bottom))' }}>
      {renderBarButton({ highlight, inviteCopied, ...props })}
    </div>
  </div>
);

export default StartGameBar;
