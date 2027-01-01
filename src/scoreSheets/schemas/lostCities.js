// 로스트 시티 (Kosmos) — 2인, 3판 합산. 판 합계만 적는다 (2026-12-16 결정). 조사: docs/reference/boardgames/lost-cities.md
const game = (n, color) => ({
  key: `game${n}`, label: `${n}판`, labelEn: `Game ${n}`, icon: '🗺️', color, allowNegative: true, maxScore: 400,
});

export const lostCitiesSchema = {
  name: 'LOST CITIES',
  type: 'flat',
  categories: [game(1, '#ca8a04'), game(2, '#15803d'), game(3, '#1d4ed8')],
  hint: '판이 끝날 때마다 그 판 점수를 적어요. 마이너스 점수도 넣을 수 있어요.\n탐험마다 (카드 합 − 20) × (투자 카드 + 1), 8장 이상이면 +20',
  hintEn: 'Enter each game\'s score when it ends. Negative scores are allowed.\nPer expedition: (card sum − 20) × (wagers + 1), +20 for 8+ cards',
};
