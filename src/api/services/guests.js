import api from '../axios';
import { EVENTS, logEvent } from './events';
import { localizeNickname } from '../../utils/nickname';

// 게임방 게스트와 이어받기 요청 (docs/plans/guest-player.md, room-seat.md 2단계).
// 게스트 = 회원 없는 게임방 자리. memberId는 -자리id, 경기 기록에는 participants[].roomMemberId로 보낸다.

export const getRoomGuests = (roomId) =>
  api.get(`/rooms/${roomId}/guests`).then(r => r.data || []);

export const addRoomGuest = (roomId, name, communityId) =>
  api.post(`/rooms/${roomId}/guests`, { name }).then(r => {
    logEvent(EVENTS.GUEST_ADDED, { roomId: Number(roomId), communityId, props: { guestId: r.data?.guestId } });
    return r.data;
  });

// { canDecide, playedHere, pending: [...], mine: {...} | null }. 요청자 닉네임은 '나간 멤버'일 수 있어 화면 언어로 바꾼다
export const getGuestClaims = (roomId) =>
  api.get(`/rooms/${roomId}/guest-claims`).then(r => {
    const localize = (c) => c && { ...c, requesterNickname: localizeNickname(c.requesterNickname) };
    return {
      canDecide: !!r.data?.canDecide,
      playedHere: !!r.data?.playedHere,
      pending: (r.data?.pending || []).map(localize),
      mine: localize(r.data?.mine) || null,
    };
  });

export const requestGuestClaim = (roomId, guestId, communityId) =>
  api.post(`/rooms/${roomId}/guests/${guestId}/claims`).then(r => {
    logEvent(EVENTS.GUEST_CLAIM_REQUESTED, { roomId: Number(roomId), communityId, props: { guestId } });
    return r.data;
  });

export const approveGuestClaim = (roomId, claim, communityId) =>
  api.post(`/rooms/${roomId}/guest-claims/${claim.claimId}/approve`).then(() => {
    logEvent(EVENTS.GUEST_CLAIMED, {
      roomId: Number(roomId), communityId, props: { guestId: claim.guestId, matchCount: claim.matchCount },
    });
  });

export const rejectGuestClaim = (roomId, claimId) =>
  api.post(`/rooms/${roomId}/guest-claims/${claimId}/reject`);
