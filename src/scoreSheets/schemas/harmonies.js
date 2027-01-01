// 하모니즈 (Libellud) — 지형 5종 + 동물 카드. 동점: 놓은 동물 큐브가 많은 사람. 조사: docs/reference/boardgames/harmonies.md
export const harmoniesSchema = {
  name: 'HARMONIES',
  type: 'flat',
  categories: [
    { key: 'trees', label: '나무', labelEn: 'Trees', icon: '🌳', color: '#16a34a' },
    { key: 'mountains', label: '산', labelEn: 'Mountains', icon: '⛰️', color: '#6b7280' },
    { key: 'fields', label: '들판', labelEn: 'Fields', icon: '🌾', color: '#ca8a04' },
    { key: 'buildings', label: '건물', labelEn: 'Buildings', icon: '🏠', color: '#dc2626' },
    { key: 'water', label: '물', labelEn: 'Water', icon: '💧', color: '#0284c7', note: '강 또는 섬', noteEn: 'River or islands' },
    { key: 'animals', label: '동물 카드', labelEn: 'Animal Cards', icon: '🐾', color: '#b45309', note: '정령 카드 포함', noteEn: 'Incl. Spirit cards', maxScore: 200 },
  ],
  tiebreak: [
    {
      key: 'tb_cubes', label: '놓은 동물 큐브', labelEn: 'Animal Cubes', lowerWins: false,
      rule: '점수가 같으면 개인판에 놓은 동물 큐브가 더 많은 사람이 이겨요.',
      ruleEn: 'If tied, the player who placed more animal cubes wins.',
      foot: '큐브도 같으면 공동 우승이에요.',
      footEn: 'If that is tied too, they share the win.',
      winNote: '동물 큐브 {value}개로', winNoteEn: 'won on {value} animal cubes',
    },
  ],
};
