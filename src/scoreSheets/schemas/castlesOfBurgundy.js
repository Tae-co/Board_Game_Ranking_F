// 버건디의 성 (alea) — 게임 중 승점 + 게임 끝 정산. 조사: docs/reference/boardgames/castles-of-burgundy.md
// 동점: 영지 빈 칸이 적은 사람 → 그래도 같으면 차례가 늦은 사람 (룰북)
export const castlesOfBurgundySchema = {
  name: 'CASTLES OF BURGUNDY',
  type: 'flat',
  categories: [
    { key: 'track', label: '게임 중 승점', labelEn: 'Score Track', icon: '🏰', color: '#1d4ed8', maxScore: 400 },
    { key: 'goods', label: '남은 상품', labelEn: 'Unsold Goods', icon: '📦', color: '#b45309' },
    { key: 'silver', label: '은화', labelEn: 'Silverlings', icon: '🪙', color: '#6b7280' },
    { key: 'workers', label: '일꾼 타일', labelEn: 'Worker Tiles', icon: '👷', color: '#0f766e', note: '2장당 1점', noteEn: '1 pt per 2', perPoint: 2 },
    { key: 'knowledge', label: '지식 타일', labelEn: 'Knowledge Tiles', icon: '📜', color: '#ca8a04', note: '게임 끝 점수', noteEn: 'End-game only' },
  ],
  tiebreak: [
    {
      key: 'tb_empty', label: '영지 빈 칸', labelEn: 'Empty Spaces', lowerWins: true, maxScore: 37,
      rule: '점수가 같으면 영지에 빈 칸이 더 적은 사람이 이겨요.',
      ruleEn: 'If tied, the player with fewer empty spaces in their estate wins.',
      foot: '빈 칸도 같으면 이번 판에서 차례가 더 늦은 사람이 이겨요. 그때는 차례를 고르는 칸이 나와요.',
      footEn: 'If that is tied too, the player later in turn order wins. A turn-order box will appear.',
      winNote: '빈 칸 {value}개로', winNoteEn: 'won with {value} empty spaces',
    },
    {
      key: 'tb_turn', label: '차례', labelEn: 'Turn Order', lowerWins: false, maxScore: 4,
      rule: '빈 칸도 같으면 이번 판에서 차례가 더 늦은 사람이 이겨요. 몇 번째 차례였는지 적어요.',
      ruleEn: 'Still tied: the player later in turn order wins. Enter each player\'s turn position.',
      winNote: '차례 {value}번째로', winNoteEn: 'won as turn {value}',
    },
  ],
};
