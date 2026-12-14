import { useState, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RankRowSkeleton } from '../components/Skeleton';
import { useLanguage } from '../i18n/LanguageContext';
import { V } from '../utils/cssUtils';
import { isChipGame } from '../utils/chipUtils';
import { mergeRankedMembers, getMyStreak, getWinRate } from '../utils/roomStats';
import { getSelectedCommunity } from '../utils/storage';
import { getAuthUserId } from '../auth/storage';
import { REGION_TIMEZONE } from '../constants/regions';
import RoomSettingsOverlay from '../components/invite/RoomSettingsOverlay';
import LeaveConfirmModal from '../components/shared/LeaveConfirmModal';
import GameCard from '../components/invite/GameCard';
import StatsCard from '../components/ranking/StatsCard';
import { EVENTS, logEvent } from '../api/services/events';
import { getCommunityMembers } from '../api/services/communities';
import PodiumRanking from '../components/ranking/PodiumRanking';
import RankingTable from '../components/ranking/RankingTable';
import RatingEditModal from '../components/ranking/RatingEditModal';
import RatingInfoModal from '../components/ranking/RatingInfoModal';
import SeasonTab from '../components/season/SeasonTab';
import SeasonHeader from '../components/season/SeasonHeader';
import SeasonEditModal from '../components/invite/SeasonEditModal';
import RoomTabs from '../components/invite/RoomTabs';
import MatchResultBanner from '../components/invite/MatchResultBanner';
import MatchHistoryTab from '../components/invite/MatchHistoryTab';
import RankingSearchBar from '../components/invite/RankingSearchBar';
import StartGameBar from '../components/invite/StartGameBar';
import InviteHeader from '../components/invite/InviteHeader';
import MembersSectionHeader from '../components/invite/MembersSectionHeader';
import { useRoomLobbyData } from '../hooks/useRoomLobbyData';
import { useInviteShare } from '../hooks/useInviteShare';
import { useRoomActions } from '../hooks/useRoomActions';
import { useMatchActions } from '../hooks/useMatchActions';
import { usePractice } from '../practice/usePractice';
import PracticeBand from '../components/practice/PracticeBand';
import CoachNote from '../components/practice/CoachNote';
import { practiceRing } from '../components/practice/practiceRing';
import { EXAMPLE_FRIEND_IDS } from '../practice/practiceState';
import { useRoomPractice } from '../practice/useRoomPractice';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { useRefetchOnResume } from '../hooks/useRefetchOnResume';
import PullRefreshIndicator from '../components/invite/PullRefreshIndicator';
import GuestSection from '../components/invite/GuestSection';
import GuestAddSheet from '../components/invite/GuestAddSheet';
import GuestClaimSheet from '../components/invite/GuestClaimSheet';
import { GuestClaimStatusCard, GuestClaimRequestCards } from '../components/invite/GuestClaimCards';
import { useRoomGuests } from '../hooks/useRoomGuests';

const PAGE_SIZE = 7;

const findSearchResult = (query, players) => {
  if (!query.trim()) return null;
  const q = query.toLowerCase();
  const idx = players.findIndex(r => r.nickname.toLowerCase().includes(q));
  if (idx === -1) return null;
  return { memberId: players[idx].memberId, pageNum: Math.floor(idx / PAGE_SIZE) };
};

const Invite = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang } = useLanguage();
  const userId = Number(getAuthUserId());
  const matchResult = location.state?.matchResult || null;
  const selectedCommunity = getSelectedCommunity();
  const communityRegion = selectedCommunity?.region;
  const communityTimezone = REGION_TIMEZONE[communityRegion] || undefined;
  const practice = usePractice();

  const [rawSelectedPlayers, setSelectedPlayers] = useState(new Set());
  const [nudge, setNudge] = useState(null); // null | 'select' | 'deselect'
  const rankingListRef = useRef(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showSeasonEdit, setShowSeasonEdit] = useState(false);
  const [activeTab, setActiveTab] = useState(location.state?.activeTab ?? 'group');
  const [showRatingInfo, setShowRatingInfo] = useState(false);
  const [page, setPage] = useState(location.state?.matchPage ?? 0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showGuestAdd, setShowGuestAdd] = useState(false);
  const [showGuestClaim, setShowGuestClaim] = useState(false);
  const [guestToast, setGuestToast] = useState(null);
  const [showClaimRequests, setShowClaimRequests] = useState(false);

  const {
    roomInfo, members, membersLoading, gameInfo,
    rankings, isRankingLoading,
    currentSeason, isSeasonLoading, closedSeasons, latestSeasonId, justReset, championIds,
    allMatches, isMatchesLoading,
  } = useRoomLobbyData(roomId, userId);
  const roomName = roomInfo.roomName || '';
  const isHost = members.find(m => m.memberId === userId)?.isHost ?? false;
  const isMember = members.some(m => m.memberId === userId);
  // 칩 게임은 점수 대신 누적 손익으로 줄 세우고, LP 수정이 없다
  const isChip = isChipGame(gameInfo);

  // 게스트(docs/plans/guest-player.md). 칩 게임방은 1차 범위 밖, 연습은 가짜 서버라 쓰지 않는다
  const guestEnabled = !!gameInfo && !isChip && !practice.active;
  const guestState = useRoomGuests({ roomId, communityId: selectedCommunity?.communityId, enabled: guestEnabled });
  const guests = useMemo(() => (guestEnabled ? guestState.guests : []), [guestEnabled, guestState.guests]);
  const guestsById = useMemo(() => Object.fromEntries(guests.map(g => [g.memberId, g])), [guests]);
  const showGuestToast = (text) => {
    setGuestToast(text);
    setTimeout(() => setGuestToast(null), 2500);
  };

  const room = useRoomActions({ roomId, userId, roomName, inviteCode: roomInfo.inviteCode, t });
  const { handleViewMatch, handleEditMatch, handleDeleteMatch } = useMatchActions({ roomId, page, t });

  const myRank = useMemo(() => rankings.find(r => r.memberId === userId), [rankings, userId]);
  const myRankPosition = useMemo(() => {
    const idx = rankings.findIndex(r => r.memberId === userId);
    return idx >= 0 ? idx + 1 : null;
  }, [rankings, userId]);
  const myWinRate = useMemo(() => getWinRate(myRank), [myRank]);
  const myStreak = useMemo(() => getMyStreak(allMatches, userId), [allMatches, userId]);
  // 게스트도 랭킹 목록에 들어간다 (캔버스 Yuna-GuestPlayer-1). 한 판이라도 한 게스트는 서버 랭킹에 있고,
  // 아직 0판인 게스트는 게스트 목록에서 꺼내 순위 없는 멤버 뒤에 붙인다. 판 수는 게스트 목록 값(전체 기간)
  const mergedPlayers = useMemo(() => {
    const merged = mergeRankedMembers(members, rankings)
      .map(p => (p.guest ? { ...p, matchCount: guestsById[p.memberId]?.matchCount ?? p.playCount } : p));
    const shown = new Set(merged.map(p => p.memberId));
    const newGuests = guests.filter(g => !shown.has(g.memberId)).map(g => ({
      memberId: g.memberId, roomMemberId: g.roomMemberId, nickname: g.name,
      guest: true, hasRank: false, matchCount: g.matchCount,
    }));
    return [...merged, ...newGuests];
  }, [members, rankings, guests, guestsById]);

  const pagedRankings = useMemo(
    () => mergedPlayers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    [mergedPlayers, page]
  );
  const totalPages = useMemo(() => Math.ceil(mergedPlayers.length / PAGE_SIZE), [mergedPlayers.length]);

  const searchResult = useMemo(() => findSearchResult(searchQuery, mergedPlayers), [searchQuery, mergedPlayers]);

  // 검색어를 칠 때 찾은 사람이 있는 페이지로 넘긴다
  const handleSearchChange = (query) => {
    setSearchQuery(query);
    const result = findSearchResult(query, mergedPlayers);
    if (result) setPage(result.pageNum);
  };

  const minPlayers = gameInfo?.minPlayers ?? 2;
  const maxPlayers = gameInfo?.maxPlayers ?? 99;
  // 고른 사람 중 지금 목록에 있는 사람만 센다. 이어받기가 승인된 게스트는 목록에서 빠지는데 선택에 남으면
  // 버튼은 3명인데 점수판은 2명이 된다 (QA guest-player 1)
  const playersById = useMemo(() => new Map(mergedPlayers.map(p => [p.memberId, p])), [mergedPlayers]);
  const selectedPlayers = useMemo(() => new Set([...rawSelectedPlayers].filter(id => playersById.has(id))),
    [rawSelectedPlayers, playersById]);

  // 인원 제한에는 게스트도 센다. 판에는 멤버가 1명 이상 있어야 한다 (서버도 막는다)
  const selectedGuestCount = [...selectedPlayers].filter(id => playersById.get(id)?.guest).length;
  const noMemberSelected = selectedPlayers.size > 0 && selectedGuestCount === selectedPlayers.size;
  const canStart = selectedPlayers.size >= minPlayers && selectedPlayers.size <= maxPlayers && !noMemberSelected;
  // 매치기록은 시즌 시작일로 거르므로 시즌이 오기 전에 그리면 지난 시즌 경기가 잠깐 보인다.
  const isLoading = activeTab === 'matches' ? (isMatchesLoading || isSeasonLoading) : (membersLoading || isRankingLoading);

  const overMax = selectedPlayers.size > maxPlayers;
  const roomPractice = useRoomPractice({
    selectedCount: selectedPlayers.size, canStart, overMax, minPlayers, maxPlayers, matchResult, t,
  });

  // The button must never claim a state it isn't in: a label promising "start"
  // while the button refuses to act is what left users stuck (see startNeedMore).
  const startLabel = canStart
    ? t('gameSelect', 'startReady').replace('{n}', selectedPlayers.size)
    : noMemberSelected && !overMax
      ? t('guest', 'needMember')
    : overMax
      ? t('gameSelect', 'startOverMax')
          .replace('{n}', selectedPlayers.size - maxPlayers)
          .replace('{max}', maxPlayers)
      : selectedPlayers.size === 0
        ? t('gameSelect', 'startPrompt')
        : t('gameSelect', 'startNeedMore')
            .replace('{n}', minPlayers - selectedPlayers.size)
            .replace('{min}', minPlayers);

  const togglePlayer = (memberId) => {
    setSelectedPlayers(prev => {
      const next = new Set(prev);
      next.has(memberId) ? next.delete(memberId) : next.add(memberId);
      return next;
    });
  };

  const handleTabChange = (tab) => {
    if (tab === 'matches') practice.advance('viewRanking', 'viewMatches');
    if (tab === 'season') practice.advance('viewMatches', 'viewSeason');
    setActiveTab(tab);
    setPage(0);
  };

  // "기록은 영원히 남는다"를 실제로 쓰는지 보려면 지난 시즌을 조회한 순간을 세야 한다 (§10).
  // season_key는 월간 시절 이벤트(2026-09)와 같은 축으로 묶어 보려고 같이 남긴다 (plan-season-reset §10).
  const handlePastSeasonViewed = useCallback((seasonId, seasonKey) => {
    logEvent(EVENTS.SEASON_PAST_VIEWED, {
      roomId: Number(roomId),
      props: { room_season_id: seasonId, season_key: seasonKey },
    });
  }, [roomId]);

  // 리셋 직후 안내에서 지난 시즌으로 넘어가는 것도 결과 열람이다.
  const handleViewPastSeason = () => {
    logEvent(EVENTS.SEASON_RESULT_OPENED, {
      roomId: Number(roomId),
      props: { room_season_id: latestSeasonId, season_key: closedSeasons[0]?.seasonKey },
    });
    handleTabChange('season');
  };

  const handleStartGame = () => {
    if (!canStart) {
      if (activeTab !== 'group') handleTabChange('group');
      // Point at the rows the user must act on: too few → the empty ones,
      // too many → the ones already picked.
      roomPractice.markTriedEarly();
      setNudge(overMax ? 'deselect' : 'select');
      setTimeout(() => setNudge(null), 1400);
      requestAnimationFrame(() => {
        rankingListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    practice.advance('startGame', 'score');
    navigate(`/score-sheet/${roomInfo.boardGameId}`, {
      state: {
        roomId,
        gameName: gameInfo?.name || '',
        // 게스트는 회원이 없어 roomMemberId(게임방 자리)로 기록된다 — 랭킹·게스트 목록 줄 둘 다 실어 온다
        players: mergedPlayers.filter(p => selectedPlayers.has(p.memberId)),
      },
    });
  };

  // 호스트가 나가면 백엔드가 방장을 넘기거나(멤버가 남을 때) 방을 지운다(혼자일 때).
  const leaveAlone = isHost && members.length <= 1;
  const leaveItems = leaveAlone
    ? [t('invite', 'leaveItemAlone')]
    : [t('invite', 'leaveItemScores'), ...(isHost ? [t('invite', 'leaveItemHost')] : [])];

  // 커뮤니티에 나 혼자면 고를 사람이 없다 — 아래 버튼을 친구 초대로 바꾸고 순위 공유는 숨긴다 (decision-log 39).
  // 모임 로비와 같은 쿼리 키라 캐시를 같이 쓴다. 불러오기 전엔 혼자가 아닌 것으로 둔다
  const communityId = selectedCommunity?.communityId;
  const { data: communityMembers } = useQuery({
    queryKey: ['communityMembers', communityId],
    queryFn: () => getCommunityMembers(communityId),
    enabled: !!communityId,
    staleTime: 1000 * 30,
  });
  const isAloneInCommunity = isMember && !!selectedCommunity?.inviteCode
    && communityMembers?.length === 1 && communityMembers[0].memberId === userId;

  // 혼자여도 게스트를 고르면 바로 시작할 수 있다 — 그땐 초대 버튼 대신 시작 버튼
  const showInviteBar = isAloneInCommunity && selectedGuestCount === 0;

  const { sharedCopiedKind, shareMyRank, shareMatchResult, shareCommunityInvite, shareGuestInvite } = useInviteShare({
    roomId, gameInfo, roomInfo, isChip, myRank, myRankPosition, myWinRate, matchResult, community: selectedCommunity, t,
  });

  // 다른 사람이 기록한 경기는 이 폰의 캐시(staleTime 1~10분)에 안 잡힌다.
  // 이 게임방의 쿼리(랭킹·경기기록·시즌·멤버)를 당기기나 앱 복귀 때 다시 받는다.
  const queryClient = useQueryClient();
  const isRoomQuery = useCallback(q => q.queryKey.includes(roomId), [roomId]);
  const handlePullRefresh = useCallback(() => {
    logEvent(EVENTS.ROOM_PULL_REFRESHED, { roomId: Number(roomId), props: { tab: activeTab } });
    return queryClient.refetchQueries({ predicate: isRoomQuery, type: 'active' }, { throwOnError: true });
  }, [queryClient, isRoomQuery, roomId, activeTab]);
  useRefetchOnResume(() => queryClient.invalidateQueries({ predicate: isRoomQuery }));

  const anyModalOpen = room.showSettings || showLeaveConfirm || showSeasonEdit || showRatingInfo || !!room.ratingEditModal
    || showGuestAdd || showGuestClaim || showClaimRequests;
  const canInviteGuest = !!selectedCommunity?.inviteCode;
  const inviteGuestFromList = (row) => {
    const guest = guestsById[row.memberId];
    if (guest) shareGuestInvite(guest, 'list');
  };
  const { pull, dragging, refreshing, failed: refreshFailed } = usePullToRefresh({
    onRefresh: handlePullRefresh,
    enabled: !anyModalOpen,
  });

  // 아래 고정 버튼 높이만큼 비운다. 혼자일 땐 버튼 위 안내 문구만큼 더
  const bottomBarSpace = showInviteBar ? 126 : 100;
  const pagePaddingBottom = activeTab === 'group'
    ? `calc(${bottomBarSpace}px + env(safe-area-inset-bottom))`
    : 'calc(28px + env(safe-area-inset-bottom))';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: V('--th-bg'), paddingBottom: pagePaddingBottom }}>

      <InviteHeader
        onBack={practice.at('viewSeason') ? () => { practice.advance('viewSeason', 'lobby'); navigate('/lobby'); } : practice.back(() => navigate('/lobby'))}
        title={t('invite', 'lobbyTitle')}
        highlightBack={practice.at('viewSeason')}
      />

      <PracticeBand t={t} />

      <div style={{ position: 'relative' }}>
      <PullRefreshIndicator pull={pull} refreshing={refreshing} failed={refreshFailed} failText={t('invite', 'refreshFailed')} />
      <div style={{
        maxWidth: 390, margin: '0 auto', padding: '20px 20px 20px', display: 'flex', flexDirection: 'column', gap: '20px',
        // 0일 때 transform을 아예 빼야 안쪽 position:fixed 요소의 기준이 바뀌지 않는다
        transform: pull > 0 ? `translateY(${pull}px)` : 'none',
        transition: dragging ? 'none' : 'transform .2s',
      }}>

        {practice.at('viewSeason') && (
          <CoachNote title={t('practice', 'seasonTitle')} desc={t('practice', 'seasonDesc')} arrow="up" arrowLeft={14} />
        )}

        {/* Board Game Card */}
        {roomInfo.boardGameId && <GameCard gameInfo={gameInfo} highlightPlayers={roomPractice.highlightPlayers} />}

        {/* Stats Card */}
        <StatsCard
          myRank={myRank}
          myWinRate={myWinRate}
          myStreak={myStreak}
          streakLoading={isMatchesLoading}
          myRankPosition={myRankPosition}
          rankLoading={isRankingLoading}
          t={t}
        />

        {roomPractice.startNote && <CoachNote title={roomPractice.startNote.title} desc={roomPractice.startNote.desc} />}

        {/* Players section */}
        <div>
          <MembersSectionHeader
            title={t('invite', 'members')}
            showShare={!!myRank && !isAloneInCommunity}
            shareCopied={sharedCopiedKind === 'my_rank'}
            onShare={practice.block(shareMyRank)}
            onOpenSettings={practice.block(room.openSettings)}
          />

          <RoomTabs
            activeTab={activeTab}
            onChange={handleTabChange}
            highlightTab={roomPractice.highlightTab}
            t={t}
          />

          {practice.at('viewRanking') && (
            <CoachNote
              title={t('practice', 'rankingTitle')}
              desc={roomPractice.rankingDesc}
              arrow="up"
              arrowLeft={160}
              style={{ marginBottom: 12 }}
            />
          )}
          {practice.at('viewMatches') && activeTab === 'matches' && (
            <CoachNote
              title={t('practice', 'matchesTitle')}
              desc={t('practice', 'matchesDesc')}
              arrow="up"
              arrowLeft={270}
              style={{ marginBottom: 12 }}
            />
          )}

          {activeTab === 'group' && guestEnabled && guestState.claims.canDecide && (
            <GuestClaimRequestCards
              claims={guestState.claims.pending}
              onApprove={guestState.approveClaim}
              onFailed={guestState.refetchClaims}
              onReject={guestState.rejectClaim}
              onApproved={(c) => showGuestToast(t('guest', 'approvedToast').replace('{requester}', c.requesterNickname ?? ''))}
              sheetOpen={showClaimRequests}
              onSheetOpenChange={setShowClaimRequests}
              busy={guestState.busy}
              t={t}
            />
          )}
          {activeTab === 'group' && guestEnabled && isMember && (
            <GuestClaimStatusCard
              mine={guestState.claims.mine}
              guests={guests}
              // 게스트를 직접 만든 모임장(어드민)에게 "내 기록이 있나요?"를 묻지 않는다. 늦게 들어온 0판 멤버만
              showAsk={guestState.claimsLoaded && !guestState.claims.playedHere && !guestState.claims.canDecide}
              onOpenSheet={() => setShowGuestClaim(true)}
              t={t}
            />
          )}

          {/* 연습은 결과를 말풍선으로 알려 준다 — 같은 내용의 배너는 뺀다 */}
          {matchResult && activeTab === 'group' && !practice.active && (
            <MatchResultBanner
              matchResult={matchResult}
              chip={isChip}
              copied={sharedCopiedKind === 'match_result'}
              onShare={shareMatchResult}
              guestsById={guestsById}
              onInviteGuest={canInviteGuest ? shareGuestInvite : undefined}
              t={t}
            />
          )}

          {/* Content */}
          {activeTab === 'season' ? (
            <SeasonTab
              roomId={roomId}
              userId={userId}
              season={currentSeason}
              region={communityRegion}
              myRankPosition={myRankPosition}
              myScore={myRank?.rating}
              chip={isChip}
              onPastSeasonViewed={handlePastSeasonViewed}
              t={t}
              lang={lang}
            />
          ) : isLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
              {[0, 1, 2, 3].map(i => <RankRowSkeleton key={i} />)}
            </div>
          ) : activeTab === 'matches' ? (
            <MatchHistoryTab
              matches={allMatches}
              page={page}
              setPage={setPage}
              myUserId={userId}
              communityTimezone={communityTimezone}
              isHost={isHost}
              onView={practice.block(handleViewMatch)}
              onEdit={practice.block(handleEditMatch)}
              onDelete={practice.block(handleDeleteMatch)}
              chip={isChip}
              t={t}
            />
          ) : mergedPlayers.length === 0 ? (
            <div style={{ borderRadius: 16, padding: 40, border: `2px dashed var(--th-border)`, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🎲</div>
              <p style={{ fontSize: 17, color: V('--th-text') }}>{t('ranking', 'noRecord')}</p>
              <p style={{ fontSize: 13, marginTop: 8, color: V('--th-text-sub') }}>{t('ranking', 'noRecordDesc')}</p>
            </div>
          ) : (
            <>
              <SeasonHeader
                season={currentSeason}
                region={communityRegion}
                compact
                justReset={justReset}
                onViewPastSeason={handleViewPastSeason}
                t={t}
                lang={lang}
              />
              {rankings.length >= 1 && (
                <PodiumRanking rankings={rankings} myUserId={userId} chip={isChip} />
              )}
              <RankingSearchBar
                showSearch={showSearch}
                setShowSearch={setShowSearch}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onSearchChange={handleSearchChange}
                onShowRatingInfo={() => setShowRatingInfo(true)}
                t={t}
              />
              <div ref={rankingListRef} style={roomPractice.highlightList ? { borderRadius: 16, padding: 8, margin: '0 -8px', ...practiceRing(true) } : undefined}>
                <RankingTable
                  pagedRankings={pagedRankings}
                  page={page}
                  setPage={setPage}
                  totalPages={totalPages}
                  myUserId={userId}
                  isHost={isHost}
                  // 연습에선 점수 직접 수정(연필)을 숨긴다 — 저장할 수 없고 캔버스에도 없다
                  onEditRating={isChip || practice.active ? undefined : room.handleOpenRatingEdit}
                  PAGE_SIZE={PAGE_SIZE}
                  selectedPlayers={selectedPlayers}
                  onToggle={isMember ? togglePlayer : undefined}
                  highlightMemberId={searchResult?.memberId}
                  nudge={nudge}
                  championIds={championIds}
                  scoreLabel={isChip ? t('ranking', 'chipHolding') : t('season', 'seasonScore')}
                  chip={isChip}
                  exampleMemberIds={practice.active ? EXAMPLE_FRIEND_IDS : undefined}
                  onInviteGuest={canInviteGuest ? inviteGuestFromList : undefined}
                />
              </div>
              {guestEnabled && (
                <GuestSection
                  guests={guests}
                  loading={guestState.guestsLoading}
                  error={guestState.guestsError}
                  onRetry={guestState.refetchGuests}
                  onAdd={isMember ? () => setShowGuestAdd(true) : undefined}
                  t={t}
                />
              )}
            </>
          )}
        </div>
      </div>
      </div>

      {/* Sticky Start Game Button — 플레이어를 고르는 그룹 랭킹 탭에서만 쓴다.
          아직 참가하지 않은 사람에겐 같은 자리에 참가하기 버튼을 보여준다. 멤버 로딩 중엔 어느 쪽인지 모르니 비워둔다. */}
      {activeTab === 'group' && !membersLoading && (
        <StartGameBar
          isMember={isMember}
          onJoin={room.handleJoinRoom}
          isJoining={room.isJoiningRoom}
          joinDisabled={room.isJoiningRoom || !roomInfo.inviteCode}
          onStart={() => practice.block(handleStartGame, 'startGame')()}
          canStart={canStart}
          overMax={overMax}
          label={startLabel}
          highlight={roomPractice.highlightStart}
          onInvite={showInviteBar ? practice.block(shareCommunityInvite) : undefined}
          inviteHint={guestEnabled ? t('guest', 'aloneHint') : undefined}
          inviteCopied={sharedCopiedKind === 'invite_code'}
          t={t}
        />
      )}

      {showGuestAdd && (
        <GuestAddSheet
          busy={guestState.busy}
          onClose={() => setShowGuestAdd(false)}
          onAdd={async (name) => {
            const guest = await guestState.addGuest(name);
            // 추가하면 바로 선택한다
            setSelectedPlayers(prev => new Set(prev).add(guest.memberId));
            setShowGuestAdd(false);
          }}
          t={t}
        />
      )}
      {showGuestClaim && (
        <GuestClaimSheet
          guests={guests}
          busy={guestState.busy}
          communityTimezone={communityTimezone}
          onClose={() => setShowGuestClaim(false)}
          onRequest={async (guest) => {
            await guestState.requestClaim(guest.guestId);
            setShowGuestClaim(false);
            showGuestToast(t('guest', 'requestedToast'));
          }}
          t={t}
        />
      )}
      {guestToast && (
        // 요청 목록 시트가 열려 있으면 시트에 가리지 않게 위에 띄운다 (Yuna-GuestPlayer-6)
        <div role="status" style={{
          position: 'fixed', left: '50%', transform: 'translateX(-50%)',
          ...(showClaimRequests ? { top: 'calc(90px + env(safe-area-inset-top))' } : { bottom: 'calc(110px + env(safe-area-inset-bottom))' }),
          zIndex: 70, padding: '10px 18px', borderRadius: 50, backgroundColor: 'rgba(17,24,39,0.9)', color: '#fff',
          fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap',
        }}>
          {guestToast}
        </div>
      )}

      {room.showSettings && (
        <RoomSettingsOverlay
          onClose={() => room.setShowSettings(false)}
          onSave={room.handleSaveSettings}
          onDeleteRoom={room.handleDeleteRoom}
          onLeaveRoom={isMember ? () => setShowLeaveConfirm(true) : undefined}
          isHost={isHost}
          editRoomName={room.editRoomName}
          setEditRoomName={room.setEditRoomName}
          members={members}
          userId={userId}
          saving={room.saving}
          onKickMember={room.handleKickMember}
          t={t}
          season={currentSeason}
          onEditSeason={() => setShowSeasonEdit(true)}
        />
      )}

      {showLeaveConfirm && (
        <LeaveConfirmModal
          title={t('invite', 'leaveTitle').replace('{name}', roomName)}
          desc={t('invite', leaveAlone ? 'leaveDescAlone' : 'leaveDesc')}
          items={leaveItems}
          note={leaveAlone ? null : t('invite', 'leaveAnonymous')}
          cancelText={t('invite', 'leaveCancel')}
          confirmText={t('invite', 'leaveRoom')}
          failText={t('invite', 'leaveFailed')}
          onClose={() => setShowLeaveConfirm(false)}
          onConfirm={room.confirmLeaveRoom}
        />
      )}

      {showSeasonEdit && currentSeason && (
        <SeasonEditModal
          season={currentSeason}
          region={communityRegion}
          onClose={() => setShowSeasonEdit(false)}
          onSave={room.handleSaveSeason}
          t={t}
        />
      )}

      {showRatingInfo && (
        <RatingInfoModal chip={isChip} onClose={() => setShowRatingInfo(false)} t={t} />
      )}
      {room.ratingEditModal && (
        <RatingEditModal
          ratingEditModal={room.ratingEditModal}
          onClose={() => room.setRatingEditModal(null)}
          ratingEditValue={room.ratingEditValue}
          setRatingEditValue={room.setRatingEditValue}
          onSave={room.handleUpdateRating}
          isSaving={room.isRatingEditSaving}
          t={t}
        />
      )}
    </div>
  );
};

export default Invite;
