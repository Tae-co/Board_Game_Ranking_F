import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createRoom } from '../api/services/rooms';
import { getGames, deleteGame } from '../api/services/games';
import CustomGameBuilder from '../components/lobby/CustomGameBuilder';
import { useLanguage } from '../i18n/LanguageContext';
import { V } from '../utils/cssUtils';
import GamePicker from '../components/lobby/GamePicker';
import SeasonFields from '../components/shared/SeasonFields';
import { defaultEndDate, isSeasonInputValid, minEndDate } from '../utils/seasonUtils';
import { getNickname } from '../auth/storage';
import { getSelectedCommunity } from '../utils/storage';
import { useApiErrorMessage } from '../hooks/useApiErrorMessage';
import { usePractice } from '../practice/usePractice';
import PracticeBand from '../components/practice/PracticeBand';
import CoachNote from '../components/practice/CoachNote';
import { practiceRing } from '../components/practice/practiceRing';

// 연습 점수판은 스플렌더로 고정한다 (decision-log 28). id는 환경마다 달라 이름으로 찾는다
const isPracticeGame = (game) => /^(catan|카탄)$/i.test(game.name?.trim() ?? '');

const CreateGroup = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const errorText = useApiErrorMessage();
  const queryClient = useQueryClient();
  const selectedCommunity = getSelectedCommunity();
  const communityId = selectedCommunity?.communityId ?? null;
  const isCommunityAdmin = selectedCommunity?.isAdmin ?? false;
  const region = selectedCommunity?.region;
  // 친구 부르기 대기실에서 넘어왔다면 온보딩의 마지막 단계로 보여준다
  const practice = usePractice();
  const inPractice = practice.at('createRoom');

  const [roomName, setRoomName] = useState(() => (inPractice ? t('practice', 'roomName') : ''));
  const [seasonName, setSeasonName] = useState(() => (inPractice ? t('practice', 'seasonName') : ''));
  const [seasonEndDate, setSeasonEndDate] = useState(() => defaultEndDate(region));
  const [selectedGameId, setSelectedGameId] = useState(null);
  // 점수판 만들기를 열 때의 검색어. 만들고 나면 게임 고르기를 새로 그려(key) 검색·페이지를 처음으로 돌린다
  const [builderName, setBuilderName] = useState('');
  const [pickerKey, setPickerKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [deletingGameId, setDeletingGameId] = useState(null);
  // 「방 만들기」를 한 번 눌러 본 뒤에만 빈 칸 안내를 보인다
  const [showErrors, setShowErrors] = useState(false);
  const [roomFocused, setRoomFocused] = useState(false);
  const roomRef = useRef(null);
  const seasonNameRef = useRef(null);
  const endRef = useRef(null);
  const gameMsgRef = useRef(null);

  // 커뮤니티별로 목록이 다르므로 캐시 키에 communityId를 포함한다
  const { data: games = [] } = useQuery({
    queryKey: ['games', communityId],
    queryFn: () => getGames(communityId),
    staleTime: 1000 * 60 * 30,
  });

  // 연습: 스플렌더 하나만 보여 주고 미리 골라 둔다
  const practiceGames = practice.active ? games.filter(isPracticeGame) : games;
  const practiceGameId = inPractice ? practiceGames[0]?.id ?? null : null;
  if (practiceGameId && selectedGameId == null) setSelectedGameId(practiceGameId);

  const handleGameCreated = (game) => {
    queryClient.invalidateQueries({ queryKey: ['games', communityId] });
    setIsBuilderOpen(false);
    setPickerKey(k => k + 1);
    setSelectedGameId(game.id);
  };

  // 커스텀 점수판은 커뮤니티 어드민만 만들 수 있다 (백엔드도 동일하게 막는다)
  const canCreateGame = isCommunityAdmin && !!communityId && !practice.active;

  const handleDeleteGame = async (game) => {
    if (!window.confirm(t('lobby', 'customDeleteConfirm').replace('{n}', game.name))) return;
    setDeletingGameId(game.id);
    try {
      await deleteGame(game.id);
      if (selectedGameId === game.id) setSelectedGameId(null);
      await queryClient.invalidateQueries({ queryKey: ['games', communityId] });
    } catch (err) {
      // 방이나 플레이 기록이 있으면 백엔드가 409로 막는다 — 그 이유를 그대로 보여준다
      alert(errorText(err, t('lobby', 'customDeleteFailed')));
    } finally {
      setDeletingGameId(null);
    }
  };

  const canCreate = !!roomName.trim() && !!selectedGameId && isSeasonInputValid(seasonName, seasonEndDate, region);

  const roomMissing = showErrors && !roomName.trim();
  const gameMissing = showErrors && !selectedGameId;

  // 버튼은 잠그지 않는다 — 빠진 칸이 있으면 위에서부터 첫 빈 칸으로 화면을 옮기고 커서를 둔다
  const focusFirstMissing = () => {
    const first = !roomName.trim() ? roomRef
      : !seasonName.trim() ? seasonNameRef
      : !(seasonEndDate && seasonEndDate >= minEndDate(region)) ? endRef
      : null;
    if (!first) {
      // 게임 목록은 화면보다 길다 — 목록 아래 안내 문구가 하단 버튼에 가리지 않게 문구를 가운데로 (문구는 이번 렌더 뒤에 생긴다)
      requestAnimationFrame(() => gameMsgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    first.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    first.current?.focus({ preventScroll: true });
  };

  const handleCreate = async () => {
    if (isSubmitting) return;
    if (!canCreate) {
      setShowErrors(true);
      focusFirstMissing();
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await createRoom({
        roomName: roomName.trim(),
        boardGameId: selectedGameId,
        seasonName: seasonName.trim(),
        seasonEndDate,
        ...(communityId ? { communityId: Number(communityId) } : {}),
      });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['communityRooms'] });
      practice.advance('createRoom', 'startGame');
      navigate(`/invite/${res.roomId}`);
    } catch (err) {
      // 어드민이 아니면 403 등 — 서버가 보낸 이유를 그대로 보여준다
      alert(errorText(err, t('lobby', 'createFailed')));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: V('--th-bg'), paddingBottom: 'calc(80px + env(safe-area-inset-bottom))' }}>

      {/* Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: V('--th-nav-bg'), borderBottom: `1px solid var(--th-border)` }}>
        <div style={{ maxWidth: 390, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
            <button
              onClick={practice.back(() => navigate('/lobby'))}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--th-primary)' }}
            >
              <ArrowLeft style={{ width: 24, height: 24 }} />
            </button>
            <h1 style={{ fontSize: '17px', fontWeight: '700', color: V('--th-text'), flex: 1 }}>
              {t('lobby', 'createGroup')}
            </h1>
          </div>
          <div
            onClick={practice.block(() => navigate('/profile'))}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              backgroundColor: 'var(--th-primary)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 14, cursor: 'pointer', flexShrink: 0,
            }}
          >
            {getNickname()[0]?.toUpperCase()}
          </div>
        </div>
      </div>

      <PracticeBand t={t} />

      <div style={{ maxWidth: 390, margin: '0 auto', padding: '24px 20px' }}>

        {inPractice && (
          <CoachNote
            title={t('practice', 'createRoomTitle')}
            desc={t('practice', 'createRoomDesc')}
            arrow="down"
            style={{ marginBottom: 20 }}
          />
        )}

        {/* Group Name */}
        <div style={{ marginBottom: '28px' }}>
          <p style={{ fontSize: '11px', fontWeight: '700', color: V('--th-text-sub'), letterSpacing: '0.08em', marginBottom: '10px' }}>
            {t('lobby', 'groupNameLabel')}
          </p>
          <input
            ref={roomRef}
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder={t('lobby', 'groupNamePlaceholder')}
            autoFocus
            style={{
              width: '100%', padding: '12px 16px', borderRadius: '12px',
              backgroundColor: V('--th-card'),
              border: `1px solid ${roomMissing ? V('--th-error') : roomFocused ? V('--th-primary') : V('--th-border')}`,
              color: V('--th-text'), fontSize: '15px', outline: 'none', boxSizing: 'border-box',
            }}
            onFocus={() => setRoomFocused(true)}
            onBlur={() => setRoomFocused(false)}
          />
          {roomMissing && (
            <p style={{ fontSize: '12px', fontWeight: '600', color: V('--th-error'), margin: '6px 0 0', lineHeight: 1.4 }}>
              {t('lobby', 'roomNameRequired')}
            </p>
          )}
        </div>

        {/* Season — 방마다 시즌을 따로 돌린다 (plan-season-reset §22) */}
        <div style={{ marginBottom: '28px' }}>
          <SeasonFields
            name={seasonName}
            setName={setSeasonName}
            endDate={seasonEndDate}
            setEndDate={setSeasonEndDate}
            region={region}
            t={t}
            showErrors={showErrors}
            nameRef={seasonNameRef}
            endRef={endRef}
          />
        </div>

        <div
          style={{
            ...(inPractice ? { borderRadius: 16, padding: 12, margin: '0 -12px', ...practiceRing(true) } : null),
            ...(gameMissing ? { borderRadius: 14, outline: `1px solid ${V('--th-error')}`, outlineOffset: 6 } : null),
          }}
        >
        <GamePicker
          key={pickerKey}
          games={practiceGames}
          selectedGameId={selectedGameId}
          onSelect={setSelectedGameId}
          canManage={canCreateGame}
          deletingGameId={deletingGameId}
          onDelete={handleDeleteGame}
          onCreateCustom={(name) => { setBuilderName(name); setIsBuilderOpen(true); }}
          t={t}
        />
        </div>
        {gameMissing && (
          <p ref={gameMsgRef} style={{ fontSize: '12px', fontWeight: '600', color: V('--th-error'), margin: '14px 0 0', lineHeight: 1.4 }}>
            {t('lobby', 'gameRequired')}
          </p>
        )}
      </div>

      {/* Sticky Create Button */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}>
        <div style={{ maxWidth: 390, margin: '0 auto', padding: '12px 20px calc(24px + env(safe-area-inset-bottom))' }}>
          <button
            onClick={handleCreate}
            disabled={isSubmitting}
            style={{
              width: '100%', padding: '14px', borderRadius: '12px',
              backgroundColor: 'var(--th-primary)', color: '#FFFFFF',
              fontWeight: '700', fontSize: '15px', border: 'none', cursor: 'pointer',
              opacity: isSubmitting ? 0.4 : 1,
              ...practiceRing(inPractice && canCreate, { pulse: true }),
            }}
          >
            {isSubmitting ? t('lobby', 'creating') : t('lobby', 'createRoom')}
          </button>
        </div>
      </div>

      {isBuilderOpen && (
        <CustomGameBuilder
          initialName={builderName}
          communityId={communityId}
          onCancel={() => setIsBuilderOpen(false)}
          onCreated={handleGameCreated}
        />
      )}
    </div>
  );
};

export default CreateGroup;
