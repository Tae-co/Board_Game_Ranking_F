// 동점 판정(tiebreak) 상자와 배너가 쓰는 순수 함수. 순위 계산 자체는 submitPayload.rankByScore

/**
 * level번째 판정까지 왔는데도 아직 누군가와 같은 사람들.
 * 합계가 같고, 앞선 판정 값이 둘 다 적혀 있으면서 같을 때만 "아직 동점"으로 본다.
 * 0점끼리는 아직 안 적은 칸이라 동점으로 보지 않는다.
 */
export const stillTied = (players, totals, tiebreaks, level) => players.filter(p => totals[p.memberId] !== 0 && players.some(q => {
  if (q.memberId === p.memberId || totals[q.memberId] !== totals[p.memberId]) return false;
  return tiebreaks.slice(0, level).every(({ values }) => {
    const a = values[p.memberId], b = values[q.memberId];
    return a != null && b != null && a === b;
  });
}));

/**
 * 1위가 동점 판정으로 정해졌으면 배너 문구 (예: "지폐 6장으로"), 아니면 null.
 * 판정을 차례대로 보며 1위가 모든 동점자를 이긴 판정의 winNote를 쓴다.
 */
export const tieWinNote = (winnerId, players, totals, tiebreaks, lang) => {
  let rivals = players.filter(q => q.memberId !== winnerId && totals[q.memberId] === totals[winnerId]);
  if (!rivals.length) return null;
  for (const tb of tiebreaks) {
    const mine = tb.values[winnerId];
    if (mine == null || rivals.some(q => tb.values[q.memberId] == null)) return null;
    if (rivals.every(q => (tb.lowerWins ? mine < tb.values[q.memberId] : mine > tb.values[q.memberId]))) {
      return ((lang === 'en' && tb.winNoteEn) || tb.winNote).replace('{value}', mine);
    }
    rivals = rivals.filter(q => tb.values[q.memberId] === mine);
  }
  return null;
};
