// 윙스팬 (Stonemaier) — 게임 끝 6항목 합. 동점: 안 쓴 먹이 토큰이 많은 사람. 조사: docs/reference/boardgames/wingspan.md
export const wingspanSchema = {
  name: 'WINGSPAN',
  type: 'flat',
  categories: [
    { key: 'birds', label: '새 카드', labelEn: 'Birds', icon: '🐦', color: '#0284c7', maxScore: 200 },
    { key: 'bonus', label: '보너스 카드', labelEn: 'Bonus Cards', icon: '🎴', color: '#7c3aed' },
    { key: 'goals', label: '라운드 목표', labelEn: 'Round Goals', icon: '🎯', color: '#16a34a' },
    { key: 'eggs', label: '알', labelEn: 'Eggs', icon: '🥚', color: '#d97706' },
    { key: 'food', label: '저장한 먹이', labelEn: 'Cached Food', icon: '🌾', color: '#b45309', note: '새 카드 위', noteEn: 'On birds' },
    { key: 'tucked', label: '깔린 카드', labelEn: 'Tucked Cards', icon: '🃏', color: '#0f766e', note: '새 카드 밑', noteEn: 'Under birds' },
  ],
  tiebreak: [
    {
      key: 'tb_food', label: '남은 먹이 토큰', labelEn: 'Unused Food', lowerWins: false,
      rule: '점수가 같으면 쓰지 않은 먹이 토큰이 더 많은 사람이 이겨요.',
      ruleEn: 'If tied, the player with more unused food tokens wins.',
      foot: '먹이도 같으면 공동 우승이에요.',
      footEn: 'If that is tied too, they share the win.',
      winNote: '남은 먹이 {value}개로', winNoteEn: 'won on {value} unused food',
    },
  ],
};
