// 점수판 참가자 이름 아래 "게스트" 표시. onPrimary: 보라 머리줄(흰 글씨) 위에 놓일 때
const GuestLabel = ({ player, t, onPrimary = false }) => {
  if (!player?.guest) return null;
  return (
    <span style={{
      display: 'block', width: 'fit-content', margin: onPrimary ? '2px auto 0' : '2px 0 0',
      fontSize: 9, fontWeight: 700, borderRadius: 20, padding: '0 6px', whiteSpace: 'nowrap',
      color: onPrimary ? '#fff' : 'var(--th-text-sub)', opacity: onPrimary ? 0.85 : 1,
      border: `1px solid ${onPrimary ? 'rgba(255,255,255,0.6)' : 'var(--th-border)'}`,
    }}>
      {t('guest', 'tag')}
    </span>
  );
};

export default GuestLabel;
