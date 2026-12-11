import InitialAvatar from '../shared/InitialAvatar';
import MedalBadge from '../shared/MedalBadge';
import { V } from '../../utils/cssUtils';
import { formatDate, formatTime, ordinalSuffix } from '../../utils/dateUtils';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatChipDelta } from '../../utils/chipUtils';
import { GuestAvatar } from '../invite/GuestSection';
import { fillCount } from '../../utils/fillCount';

// chip: 칩 게임이면 손익을 쉼표로 보여주고, 바이인 방식은 진 사람이 모두 2등이라 등수 대신 승리/패배만 쓴다
const MatchCard = ({ match, myUserId, communityTimezone, isHost, onView, onEdit, onDelete, chip = false }) => {
  const { t, lang } = useLanguage();
  const myParticipant = match.participants?.find(p => p.memberId === myUserId);
  const isVictory = myParticipant?.placement === 1;
  const ratingChange = myParticipant?.ratingChange ?? 0;
  const ratingSign = ratingChange >= 0 ? '+' : '';
  const visibleParticipants = (match.participants || []).slice(0, 3);
  const extraCount = (match.participants?.length || 0) - 3;
  const hasScoreData = match.participants?.some(p => p.scoresJson);
  // 게스트가 낀 판·회원 1명 판·이어받은 판은 점수가 안 바뀐다 (rated=false) — "+0" 대신 "점수 변동 없음"
  const unrated = myParticipant?.rated === false;
  const resultColor = unrated ? V('--th-text-sub') : isVictory ? '#16a34a' : '#dc2626';
  const guestCount = (match.participants || []).filter(p => p.guest).length;
  const playersText = guestCount > 0
    ? fillCount(t('guest', 'matchPlayers').replace('{n}', match.participants.length), guestCount, '{m}')
    : t('ranking', 'matchPlayers').replace('{n}', match.participants?.length || 0);
  const placement = myParticipant?.placement ?? 0;
  const resultLabel = isVictory
    ? t('ranking', 'matchVictory')
    : chip ? t('ranking', 'matchDefeat')
    : t('ranking', 'matchPlace').replace('{n}', lang === 'ko' ? placement : ordinalSuffix(placement));

  return (
    <div style={{ borderRadius: 16, padding: '14px 16px', backgroundColor: V('--th-card'), border: `1px solid var(--th-border)`, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: V('--th-text') }}>{formatDate(match.playedAt, communityTimezone)}</div>
          <div style={{ fontSize: 11, color: V('--th-text-sub'), marginTop: 2 }}>{formatTime(match.playedAt, communityTimezone)} · {playersText}</div>
        </div>
        {myParticipant && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 18, fontWeight: 900, color: resultColor, lineHeight: 1 }}>
              {unrated
                ? t('ranking', 'matchPlace').replace('{n}', lang === 'ko' ? placement : ordinalSuffix(placement))
                : chip ? formatChipDelta(ratingChange) : `${ratingSign}${Math.round(ratingChange)}`}
            </div>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.05em', color: resultColor, marginTop: 2 }}>
              {unrated ? t('guest', 'noChange') : resultLabel}
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex' }}>
          {visibleParticipants.map((p, i) => (
            <div key={p.memberId} style={{ marginLeft: i === 0 ? 0 : -10, zIndex: visibleParticipants.length - i, position: 'relative' }}>
              {p.guest
                ? <span style={{ display: 'block', borderRadius: '50%', backgroundColor: V('--th-card') }}><GuestAvatar name={p.nickname} size={36} fontSize={14} /></span>
                : <InitialAvatar nickname={p.nickname} profileImage={p.profileImage} size={36} fontSize={14} />}
              {p.placement >= 1 && p.placement <= (chip ? 1 : 3) && (
                <div style={{ position: 'absolute', top: -8, left: -4, lineHeight: 0 }}>
                  <MedalBadge place={p.placement} size={18} />
                </div>
              )}
            </div>
          ))}
          {extraCount > 0 && (
            <div style={{ marginLeft: -10, width: 36, height: 36, borderRadius: '50%', background: V('--th-border'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: V('--th-text-sub'), zIndex: 0 }}>
              +{extraCount}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          {hasScoreData && (
            <button onClick={() => onView(match)} style={{ fontSize: 12, fontWeight: 600, color: V('--th-primary'), background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              {t('ranking', 'matchDetails')}
            </button>
          )}
          {isHost && (
            <div style={{ display: 'flex', gap: 8 }}>
              {hasScoreData && (
                <button onClick={() => onEdit(match)} style={{ fontSize: 10, fontWeight: 600, color: V('--th-text-sub'), background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>{t('common', 'edit')}</button>
              )}
              <button onClick={() => onDelete(match.matchId)} style={{ fontSize: 10, fontWeight: 600, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>{t('common', 'delete')}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
