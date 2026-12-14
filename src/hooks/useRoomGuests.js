import { useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getRoomGuests, addRoomGuest, getGuestClaims, requestGuestClaim, approveGuestClaim, rejectGuestClaim,
} from '../api/services/guests';

/**
 * 게임방 게스트 목록과 이어받기 요청. 쿼리 키에 roomId를 넣어 게임방 당겨서 새로고침에 같이 걸린다.
 * enabled: 칩 게임방·연습 중엔 게스트를 안 쓴다.
 */
export const useRoomGuests = ({ roomId, communityId, enabled }) => {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const guestsQuery = useQuery({
    queryKey: ['guests', roomId],
    queryFn: () => getRoomGuests(roomId),
    enabled,
    staleTime: 1000 * 30,
  });
  const claimsQuery = useQuery({
    queryKey: ['guestClaims', roomId],
    queryFn: () => getGuestClaims(roomId),
    enabled,
    staleTime: 1000 * 30,
  });

  const refreshAll = useCallback(() => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['guests', roomId] }),
    queryClient.invalidateQueries({ queryKey: ['guestClaims', roomId] }),
  ]), [queryClient, roomId]);

  const run = useCallback(async (fn) => {
    setBusy(true);
    try { return await fn(); } finally { setBusy(false); }
  }, []);

  const addGuest = (name) => run(async () => {
    const guest = await addRoomGuest(roomId, name, communityId);
    queryClient.setQueryData(['guests', roomId], (old) => (Array.isArray(old) ? [...old, guest] : [guest]));
    return guest;
  });

  const requestClaim = (guestId) => run(async () => {
    await requestGuestClaim(roomId, guestId, communityId);
    await refreshAll();
  });

  // 승인하면 게스트 자리가 회원 자리가 된다 — 랭킹(게스트 줄이 회원 줄로)·매치기록·커뮤니티 로비 요청 수도 다시 받는다
  const approveClaim = (claim) => run(async () => {
    await approveGuestClaim(roomId, claim, communityId);
    await Promise.all([
      refreshAll(),
      queryClient.invalidateQueries({ queryKey: ['rankings', roomId] }),
      queryClient.invalidateQueries({ queryKey: ['seasonPodium', roomId] }),
      queryClient.invalidateQueries({ queryKey: ['matches', roomId] }),
      queryClient.invalidateQueries({ queryKey: ['communityRooms'] }),
    ]);
  });

  const rejectClaim = (claim) => run(async () => {
    await rejectGuestClaim(roomId, claim.claimId);
    await Promise.all([refreshAll(), queryClient.invalidateQueries({ queryKey: ['communityRooms'] })]);
  });

  return {
    guests: guestsQuery.data ?? [],
    guestsLoading: guestsQuery.isLoading,
    guestsError: guestsQuery.isError,
    refetchGuests: guestsQuery.refetch,
    claims: claimsQuery.data ?? { canDecide: false, playedHere: true, pending: [], mine: null },
    claimsLoaded: claimsQuery.isSuccess,
    refetchClaims: claimsQuery.refetch,
    busy,
    addGuest, requestClaim, approveClaim, rejectClaim,
  };
};
