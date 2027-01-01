import { V } from '../../utils/cssUtils';

// 7원더스 대결 (Repos) — 2인. 군사·과학 승리면 바로 끝나 승자만 고르고, 아니면 점수 8항목 합.
// 동점: 시민 건물(파랑) 점수가 높은 사람. 조사: docs/reference/boardgames/7-wonders-duel.md
export const sevenWondersDuelSchema = {
  name: '7 WONDERS DUEL',
  type: 'flat',
  winConditions: [
    { key: 'civilian', label: '점수 승리', labelEn: 'Civilian', desc: '3시대까지 끝', descEn: 'After Age III', color: V('--th-primary') },
    { key: 'military', label: '군사 승리', labelEn: 'Military', desc: '상대 수도 도달', descEn: 'Reached capital', color: '#dc2626', instant: true },
    { key: 'science', label: '과학 승리', labelEn: 'Scientific', desc: '다른 기호 6개', descEn: '6 symbols', color: '#15803d', instant: true },
  ],
  instantHint: '군사·과학 승리는 게임이 바로 끝나서 점수를 적지 않아요.',
  instantHintEn: 'Military and scientific victories end the game at once, so there is no score to enter.',
  categories: [
    { key: 'civilian', label: '시민 건물', labelEn: 'Civilian', icon: '🟦', color: '#2563eb', note: '파랑', noteEn: 'Blue' },
    { key: 'scientific', label: '과학 건물', labelEn: 'Scientific', icon: '🟩', color: '#16a34a', note: '초록', noteEn: 'Green' },
    { key: 'commercial', label: '상업 건물', labelEn: 'Commercial', icon: '🟨', color: '#ca8a04', note: '노랑', noteEn: 'Yellow' },
    { key: 'guilds', label: '길드', labelEn: 'Guilds', icon: '🟪', color: '#9333ea', note: '보라', noteEn: 'Purple' },
    { key: 'wonders', label: '불가사의', labelEn: 'Wonders', icon: '🏛️', color: '#b45309' },
    { key: 'progress', label: '진보 토큰', labelEn: 'Progress', icon: '⚙️', color: '#0f766e' },
    { key: 'coins', label: '남은 동전', labelEn: 'Coins', icon: '🪙', color: '#6b7280', perPoint: 3 },
    { key: 'military', label: '군사', labelEn: 'Military', icon: '⚔️', color: '#dc2626', maxScore: 10 },
  ],
  tiebreak: [
    { key: 'tb_civilian', from: 'civilian', lowerWins: false, winNote: '시민 건물 {value}점으로', winNoteEn: 'won on {value} civilian points' },
  ],
};
