// 카르카손 (Hans im Glück) — 점수 트랙 + 끝난 뒤 정산. 룰북에 최종 동점 규칙이 없어 동순위. 조사: docs/reference/boardgames/carcassonne.md
export const carcassonneSchema = {
  name: 'CARCASSONNE',
  type: 'flat',
  categories: [
    { key: 'track', label: '트랙 점수', labelEn: 'Track Score', icon: '🏰', color: '#2563eb', maxScore: 400 },
    { key: 'unfinished', label: '미완성 지형', labelEn: 'Unfinished', icon: '🧩', color: '#b45309', note: '길·도시·수도원', noteEn: 'Road, city, monastery' },
    { key: 'fields', label: '들판 (농부)', labelEn: 'Fields (Farmers)', icon: '🌾', color: '#16a34a' },
  ],
  hint: '끝난 뒤 정산까지 점수 트랙에서 했다면 첫 칸에 최종 점수만 적어도 돼요. 농부 규칙을 안 썼으면 들판은 비워 두세요.',
  hintEn: 'If you already did final scoring on the track, just enter the final score in the first row. Leave fields empty if you played without farmers.',
};
