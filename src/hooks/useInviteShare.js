import { useState } from 'react';
import { Share } from '@capacitor/share';
import { EVENTS, logEvent } from '../api/services/events';
import { formatChipDelta } from '../utils/chipUtils';
import { getNickname } from '../auth/storage';
import { fillJosa } from '../utils/josa';
import { fillCount } from '../utils/fillCount';

/**
 * 게임방 로비의 공유 세 가지(내 순위, 방금 경기 결과, 커뮤니티 초대).
 * sharedCopiedKind는 공유 시트가 없어 클립보드로 복사했을 때 2초 동안 그 종류('my_rank' | 'match_result' | 'invite_code')다.
 */
export const useInviteShare = ({ roomId, gameInfo, roomInfo, isChip, myRank, myRankPosition, myWinRate, matchResult, community, t }) => {
  const [sharedCopiedKind, setSharedCopiedKind] = useState(null);

  // 바이럴 퍼널의 시작점. 그룹 로비 진입이 아니라 "실제로 공유를 시도했다"만 센다.
  //
  // @capacitor/share는 네이티브에선 OS 공유 시트를, 웹에선 navigator.share를 쓴다.
  // 예전에는 navigator.share가 없으면 그냥 return해서 버튼이 죽어 있었다 — 안드로이드
  // WebView는 Web Share API를 구현하지 않아서 앱 유저가 눌러도 아무 일이 없었다.
  // 공유 시트가 없는 환경에서는 클립보드로 떨어뜨린다.
  //
  // 계측은 분기보다 앞에 둔다. 뒤에 두면 공유 시트가 없는 플랫폼의 시도가 통째로 빠져
  // 바이럴 퍼널이 iOS 유저만의 것처럼 보인다.
  const nativeShare = async (title, text, kind, { communityId, props } = {}) => {
    logEvent(EVENTS.INVITE_SHARED, { roomId: Number(roomId), communityId, props: { kind, ...props } });

    let canShare = false;
    try { canShare = (await Share.canShare()).value; } catch { canShare = false; }

    if (canShare) {
      // 사용자가 시트를 닫은 것도 reject다. 폴백으로 떨어뜨리면 취소가 곧 복사가 된다.
      await Share.share({ title, text }).catch(() => {});
      return;
    }

    try {
      await navigator.clipboard.writeText(title ? `${title}\n${text}` : text);
      setSharedCopiedKind(kind);
      setTimeout(() => setSharedCopiedKind(null), 2000);
    } catch {
      alert(t('invite', 'shareUnavailable'));
    }
  };

  const shareMyRank = () => {
    if (!myRank || !myRankPosition) return;
    const gameName = gameInfo?.name || roomInfo?.roomName || t('invite', 'defaultGameName');
    const nickname = getNickname() || myRank.nickname;
    nativeShare(
      t('invite', 'shareMyRankTitle').replace('{nickname}', nickname).replace('{game}', gameName),
      t('invite', isChip ? 'shareMyRankTextChip' : 'shareMyRankText')
        .replace('{rank}', myRankPosition).replace('{rating}', isChip ? formatChipDelta(myRank.rating) : Math.round(myRank.rating))
        .replace('{winRate}', myWinRate).replace('{wins}', myRank.winCount).replace('{losses}', myRank.loseCount),
      'my_rank',
    );
  };

  const shareMatchResult = () => {
    if (!matchResult) return;
    const gameName = gameInfo?.name || roomInfo?.roomName || t('invite', 'defaultGameName');
    const lines = [...matchResult]
      .sort((a, b) => b.ratingChange - a.ratingChange)
      .map(r => `${r.nickname} ${r.guest ? t('guest', 'resultGuest') : isChip ? formatChipDelta(r.ratingChange) : `${r.ratingChange >= 0 ? '+' : ''}${Math.round(r.ratingChange)}`}`)
      .join(' · ');
    nativeShare(
      t('invite', 'shareMatchTitle').replace('{game}', gameName),
      t('invite', 'shareMatchText').replace('{lines}', lines),
      'match_result',
    );
  };

  // 커뮤니티에 혼자일 때 아래 버튼. 순위 공유를 초대로 착각해 코드 없는 메시지가 나가던 문제(decision-log 39).
  // iOS 공유 시트는 텍스트 공유에서 title을 버리기도 해서, 커뮤니티 이름까지 전부 text에 담는다.
  const shareCommunityInvite = () => {
    if (!community?.inviteCode) return;
    void nativeShare(
      undefined,
      t('invite', 'shareInviteText')
        .replace('{community}', community.name ?? '')
        .replace('{code}', community.inviteCode),
      'invite_code',
      { communityId: community.communityId, props: { source: 'room_lobby' } },
    );
  };

  // 게스트 초대: 게스트 이름과 쌓인 판 수를 넣고, 커뮤니티 참가 → 게임방 참가 → 내 기록이 있어요 순서를 적는다.
  // from = result(저장 직후 배너) | list(게스트 목록). 퍼널 GUEST_ADDED → GUEST_INVITE_TAPPED → 요청 → 승인
  const shareGuestInvite = (guest, from) => {
    if (!community?.inviteCode || !guest) return;
    logEvent(EVENTS.GUEST_INVITE_TAPPED, {
      roomId: Number(roomId), communityId: community.communityId, props: { guestId: guest.guestId, from },
    });
    const roomName = roomInfo?.roomName ?? '';
    void nativeShare(
      undefined,
      fillCount(fillJosa(t('guest', 'shareText'), roomName)
        .replaceAll('{name}', guest.name)
        .replace('{community}', community.name ?? '')
        .replace('{code}', community.inviteCode)
        .replace('{room}', roomName), guest.matchCount),
      'guest_invite',
      { communityId: community.communityId, props: { source: from } },
    );
  };

  return { sharedCopiedKind, shareMyRank, shareMatchResult, shareCommunityInvite, shareGuestInvite };
};
