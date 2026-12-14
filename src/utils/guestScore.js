// 게스트 점수. 아직 한 판도 안 한 게스트는 서버가 null을 준다 — 시작 점수 500으로 보여 준다
export const guestScore = (guest) => Math.round(guest?.score ?? 500);
