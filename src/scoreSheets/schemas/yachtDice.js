// 요트 다이스 — 한국에서 널리 쓰는 규칙 (상단 1~6 합 63점↑ 보너스 35). 조사: docs/reference/boardgames/yacht-dice.md
// 상자 점수표에 칸별로 이미 적혀 있으니 상단 합·하단 합만 옮겨 적는다.
export const UPPER_BONUS_THRESHOLD = 63;
export const UPPER_BONUS = 35;

export const yachtDiceSchema = {
  name: 'YACHT DICE',
  type: 'flat',
  categories: [
    { key: 'upper', label: '상단 (1~6)', labelEn: 'Upper (1–6)', icon: '🎲', color: '#1d4ed8', maxScore: 105 },
    {
      key: 'bonus', label: '상단 보너스', labelEn: 'Upper Bonus', icon: '⭐', color: '#ca8a04',
      note: '63점↑ 자동', noteEn: 'Auto at 63+',
      derived: (get) => (get('upper') >= UPPER_BONUS_THRESHOLD ? UPPER_BONUS : 0),
    },
    { key: 'lower', label: '하단 족보', labelEn: 'Lower Combos', icon: '🛥️', color: '#0f766e', maxScore: 185 },
  ],
  hint: '상자 점수표의 1~6 합계와 아래 족보 합계만 옮겨 적어요. 1~6 합계가 63점 이상이면 보너스 35점이 자동으로 붙어요.',
  hintEn: 'Copy only the 1–6 subtotal and the combos subtotal from your score pad. A 35-point bonus is added automatically when 1–6 reaches 63.',
};
