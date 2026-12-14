import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import api, { ensureToken } from '../axios';
import { getAnonId } from '../../utils/storage';

// 백엔드 EventName enum과 1:1로 맞춘다. 여기 없는 이름은 서버가 202로 받고 조용히 버린다.
export const EVENTS = Object.freeze({
  LOGIN_STARTED: 'LOGIN_STARTED',
  COMMUNITY_CREATE_STARTED: 'COMMUNITY_CREATE_STARTED',
  COMMUNITY_CREATE_COMPLETED: 'COMMUNITY_CREATE_COMPLETED',
  COMMUNITY_JOIN_STARTED: 'COMMUNITY_JOIN_STARTED',
  COMMUNITY_JOIN_COMPLETED: 'COMMUNITY_JOIN_COMPLETED',
  ROOM_CREATE_STARTED: 'ROOM_CREATE_STARTED',
  ROOM_CREATE_COMPLETED: 'ROOM_CREATE_COMPLETED',
  GROUP_LOBBY_OPENED: 'GROUP_LOBBY_OPENED',
  SCORE_SHEET_OPENED: 'SCORE_SHEET_OPENED',
  MATCH_SUBMITTED: 'MATCH_SUBMITTED',
  // 게임방 화면 당겨서 새로고침. props.tab = group|matches|season
  ROOM_PULL_REFRESHED: 'ROOM_PULL_REFRESHED',
  CUSTOM_GAME_CREATED: 'CUSTOM_GAME_CREATED',
  INVITE_SHARED: 'INVITE_SHARED',
  INVITE_LANDING_OPENED: 'INVITE_LANDING_OPENED',
  // props.launch = cold | resume(30분 이상 백그라운드 뒤 복귀)
  APP_OPENED: 'APP_OPENED',
  // 시즌제 (plan-season-reset §10). SEASON_ROLLED_OVER는 서버만 남긴다 —
  // 프론트가 관측할 수 없는 사건이고, 리셋 지표의 분모라 위조되면 안 된다.
  SEASON_RESULT_OPENED: 'SEASON_RESULT_OPENED',
  SEASON_PAST_VIEWED: 'SEASON_PAST_VIEWED',
  // 점수판 헤더 의견 버튼. SENT는 메일 앱을 연 시점이다 — 실제 발송 여부는 앱이 모른다
  SCORE_SHEET_FEEDBACK_OPENED: 'SCORE_SHEET_FEEDBACK_OPENED',
  SCORE_SHEET_FEEDBACK_SENT: 'SCORE_SHEET_FEEDBACK_SENT',
  // 연습 가이드. 연습 중 다른 이벤트는 가짜 서버가 버리고 이 둘만 실제 서버로 간다 (practiceServer isPassthrough).
  // COMPLETED는 마지막 단계(done)에 도착한 때다 — 중간에 나가기는 세지 않는다
  PRACTICE_STARTED: 'PRACTICE_STARTED',
  PRACTICE_COMPLETED: 'PRACTICE_COMPLETED',
  // 게스트 플레이어 퍼널 (docs/plans/guest-player.md): 추가 → 초대 공유 → 이어받기 요청 → 어드민 승인.
  // GUEST_INVITE_TAPPED props.from = result(저장 직후 배너) | list(게스트 목록)
  GUEST_ADDED: 'GUEST_ADDED',
  GUEST_INVITE_TAPPED: 'GUEST_INVITE_TAPPED',
  GUEST_CLAIM_REQUESTED: 'GUEST_CLAIM_REQUESTED',
  GUEST_CLAIMED: 'GUEST_CLAIMED',
});

// 세션 = 앱이 로드된 한 번, 또는 오래 백그라운드에 있다가 돌아온 뒤(App.jsx).
const newSessionId = () =>
  crypto?.randomUUID?.() ?? `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

let sessionId = newSessionId();

export const startNewSession = () => { sessionId = newSessionId(); };

// StrictMode는 개발에서 이펙트를 두 번 실행하고, 리마운트도 같은 이벤트를 연달아 만든다.
// 같은 이벤트가 같은 차원으로 1초 안에 반복되면 한 번만 보낸다 —
// 사용자가 실제로 화면을 다시 여는 간격은 그보다 훨씬 길다.
const DEDUPE_WINDOW_MS = 1000;
const lastSentAt = new Map();

const isDuplicate = (key) => {
  const now = Date.now();
  const previous = lastSentAt.get(key);
  lastSentAt.set(key, now);
  return previous != null && now - previous < DEDUPE_WINDOW_MS;
};

// 네이티브 빌드 버전. 웹에서는 getInfo가 없어 null로 남는다.
let appVersion = null;
CapApp.getInfo().then(info => { appVersion = info.version; }).catch(() => {});

export const getAppVersion = () => appVersion;

/**
 * 행동 이벤트 기록. 계측은 제품 기능이 아니므로 응답을 기다리지 않고,
 * 실패해도 호출부에 영향을 주지 않는다.
 */
export const logEvent = (eventName, payload = {}) => {
  if (isDuplicate(`${eventName}:${JSON.stringify(payload)}`)) return;

  // 콜드 스타트 직후에는 accessToken이 아직 없고, 백그라운드 복귀 직후에는 만료돼 있다.
  // 그대로 보내면 로그인 사용자의 이벤트까지 member_id NULL로 저장된다 — ensureToken이 먼저 갱신한다.
  ensureToken().finally(() => {
    api.post('/events', {
      eventName,
      anonId: getAnonId(),
      sessionId,
      platform: Capacitor.getPlatform(),
      appVersion,
      ...payload,
    }).catch(() => {});
  });
};
