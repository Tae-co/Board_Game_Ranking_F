// 커피 러시 (코리아보드게임즈) — 기본판과 겨울판은 배점이 달라 점수판도 따로 (2026-12-30 결정).
// 동점: 완료한 주문(좋아요)이 많은 사람 → 토큰이 많은 사람. 조사: docs/reference/boardgames/coffee-rush.md, coffee-rush-winter.md
const tokenTiebreak = (key, label, labelEn, prev, prevEn) => ({
  key, label, labelEn, lowerWins: false,
  rule: `점수와 ${prev}까지 같으면 ${label}이 더 많은 사람이 이겨요.`,
  ruleEn: `If points and ${prevEn} are tied, the player with more ${labelEn.toLowerCase()} wins.`,
  foot: '토큰도 같으면 공동 우승이에요.',
  footEn: 'If that is tied too, they share the win.',
  winNote: `${label} {value}개로`, winNoteEn: `won on {value} ${labelEn.toLowerCase()}`,
});

export const coffeeRushSchema = {
  name: 'COFFEE RUSH',
  type: 'flat',
  categories: [
    { key: 'orders', label: '완료한 주문', labelEn: 'Completed Orders', icon: '☕', color: '#92400e' },
    { key: 'upgrades', label: '업그레이드', labelEn: 'Upgrades', icon: '⬆️', color: '#2563eb', multiplier: 2, maxScore: 4 },
    { key: 'penalties', label: '벌점 카드', labelEn: 'Penalties', icon: '👎', color: '#dc2626', negative: true },
  ],
  hint: '업그레이드에 쓴 주문 카드는 빼고, 지금 남아 있는 완료 주문만 세요.',
  hintEn: 'Count only the completed orders you still have, not the ones spent on upgrades.',
  tiebreak: [
    { key: 'tb_orders', from: 'orders', lowerWins: false, winNote: '완료한 주문 {value}장으로', winNoteEn: 'won on {value} completed orders' },
    tokenTiebreak('tb_rush', '러시 토큰', 'Rush Tokens', '완료한 주문', 'completed orders'),
  ],
};

export const coffeeRushWinterSchema = {
  name: 'COFFEE RUSH: WINTER',
  type: 'flat',
  categories: [
    { key: 'likes', label: '좋아요 카드', labelEn: 'Likes', icon: '👍', color: '#92400e', multiplier: 2 },
    { key: 'upgrades', label: '업그레이드', labelEn: 'Upgrades', icon: '⬆️', color: '#2563eb', multiplier: 5, maxScore: 4 },
    { key: 'penalties', label: '벌점 카드', labelEn: 'Penalties', icon: '👎', color: '#dc2626', negative: true },
  ],
  hint: '업그레이드에 쓴 좋아요 카드는 빼고, 지금 남아 있는 카드만 세요.',
  hintEn: 'Count only the Like cards you still have, not the ones spent on upgrades.',
  tiebreak: [
    { key: 'tb_likes', from: 'likes', lowerWins: false, winNote: '좋아요 {value}장으로', winNoteEn: 'won on {value} Likes' },
    tokenTiebreak('tb_cookies', '쿠키 토큰', 'Cookie Tokens', '좋아요 카드', 'Likes'),
  ],
};
