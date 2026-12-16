// 라스베가스 (alea/Ravensburger) — 4라운드 뒤 돈이 가장 많은 사람이 승리. 조사: docs/reference/boardgames/las-vegas.md
// 지폐가 모두 $10,000 단위라 만 달러 단위로 적는다. 동점이면 지폐 장수가 많은 사람 (룰북)
export const lasVegasSchema = {
  name: 'LAS VEGAS',
  type: 'flat',
  categories: [
    { key: 'money', label: '획득 금액', labelEn: 'Money', icon: '💵', color: '#15803d', note: '만 달러', noteEn: '× $10,000', maxScore: 250 },
  ],
  hint: '지폐는 모두 만 달러 단위예요. $420,000이면 42를 적어요.',
  hintEn: 'Every banknote is a multiple of $10,000. Enter 42 for $420,000.',
  tiebreak: [
    {
      key: 'tb_banknotes', label: '지폐 장수', labelEn: 'Banknotes', lowerWins: false, maxScore: 54,
      rule: '금액이 같으면 지폐를 더 많이 가진 사람이 이겨요.',
      ruleEn: 'If money is tied, the player with more banknotes wins.',
      foot: '장수도 같으면 공동 우승이에요.',
      footEn: 'If that is tied too, they share the win.',
      winNote: '지폐 {value}장으로', winNoteEn: 'won on {value} banknotes',
    },
  ],
};
