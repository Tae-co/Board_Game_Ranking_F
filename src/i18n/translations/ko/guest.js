// 게스트 플레이어 (docs/plans/guest-player.md). 문구는 docs/marketing/guest-player-copy.md 의 바꿀 말 기준
// {와}·{을}·{가}는 앞 낱말의 받침에 맞춰 코드가 채운다 (utils/josa.js)
export default {
  // 게임방 랭킹 탭의 게스트 영역
  sectionTitle: '게스트',
  sectionHint: '랭킹에는 안 나와요',
  tag: '게스트',
  matchCount: '{n}판',
  invite: '초대하기',
  add: '+ 게스트 추가',
  scoreNote: '게스트가 낀 판은 멤버끼리만 점수가 바뀌어요',
  emptyTitle: '아직 게스트가 없어요',
  emptyDesc: '친구가 가입 전이어도 이름만 적고 바로 기록할 수 있어요',
  loadFailed: '게스트를 불러오지 못했어요',
  retry: '다시 시도',
  aloneHint: '게스트를 고르면 바로 게임을 시작할 수 있어요',
  needMember: '멤버를 한 명 이상 골라 주세요',

  // 추가 시트
  addTitle: '게스트 추가',
  addDesc: '가입하지 않은 친구도 이름만 적으면 같이 기록할 수 있어요',
  addPlaceholder: '이름 (2~20자)',
  addInfoClaim: '초대한 친구가 들어오면 이 기록을 이어받을 수 있어요',
  addButton: '추가하고 선택',
  adding: '추가하는 중...',
  nameTaken: '이 게임방에 이미 있는 게스트예요. 목록에서 골라 주세요',
  nameInvalid: '2~20자, 한글·영문·숫자·이모지만 쓸 수 있어요',
  saveFailed: '저장하지 못했어요. 다시 눌러 주세요',

  // 저장 직후 결과 배너
  resultGuest: '게스트',
  resultNote: '게스트는 빼고 멤버끼리만 점수를 계산했어요',
  resultSolo: '기록은 남았어요. 멤버가 혼자라 점수는 그대로예요',
  resultPiled: '{name} 님 기록이 {n}판 쌓였어요',
  resultClaimHint: '초대하면 {name} 님이 이 기록을 이어받을 수 있어요',
  inviteGuest: '{name} 님 초대하기',

  // 매치기록
  matchPlayers: '{n}명 (게스트 {m})',
  noChange: '점수 변동 없음',

  // 이어받기 (요청하는 사람)
  askTitle: '가입 전에 같이 한 판이 있나요?',
  askDesc: '게스트로 남은 기록을 내 기록으로 가져올 수 있어요',
  claimLink: '내 기록이 있어요',
  sheetTitle: '어느 기록이 내 거예요?',
  sheetDesc: '어드민이 승인하면 내 매치기록에 보여요. 지난 판은 누구의 점수도 바꾸지 않아요',
  sheetItem: '{n}판 · 마지막 {date}',
  sheetItemNone: '아직 기록 없음',
  sheetPending: '다른 사람이 요청 중이에요',
  sheetButton: '{name} 기록 요청하기',
  sheetPick: '기록을 골라 주세요',
  sameMatch: '‘{name}’{와} 함께 뛴 판이 있어서 가져올 수 없어요',
  requestedTitle: '‘{name}’ 기록을 요청했어요',
  requestedDesc: '어드민이 승인하면 매치기록에 {n}판이 보여요. 알림이 따로 없으니 어드민에게 알려 주세요',
  requestedToast: '요청을 보냈어요',
  rejected: '‘{name}’ 기록 요청이 거절됐어요',
  rejectedAction: '다른 기록 고르기',

  // 이어받기 (커뮤니티 어드민)
  requestLabel: '기록 가져가기 요청',
  requestTitle: '게스트 ‘{guest}’{가} {requester} 님인가요?',
  requestDesc: '맞으면 {n}판이 {requester} 님 기록이 돼요',
  reject: '거절',
  approve: '승인',
  cancel: '취소',
  confirmTitle: '‘{guest}’ 기록을 {requester} 님에게 넘길까요?',
  confirmDesc: '{n}판이 {requester} 님 매치기록으로 옮겨지고 게스트 ‘{guest}’는 목록에서 사라져요. 누구의 점수도 바뀌지 않아요. 되돌릴 수 없어요.',
  close: '닫기',
  claimFailedLeft: '{requester} 님이 게임방을 나가서 승인할 수 없어요. 거절해 주세요',
  claimFailedSameMatch: '{requester} 님이 ‘{guest}’{와} 함께 뛴 판이 생겨서 승인할 수 없어요. 거절해 주세요',
  claimFailedDecided: '이미 처리된 요청이에요',
  approvedToast: '{requester} 님에게 기록을 넘겼어요',

  // 커뮤니티 로비 게임방 카드
  requestBadge: '요청 {n}',

  // 초대 공유 (기기 공유 시트)
  shareText: '{name} 님, 「{community}」에 같이 한 기록 {n}판이 남아 있어요!\n1. YadaRank 앱을 받고 초대 코드 {code} 입력\n2. 「{room}」{을} 누르고 「참가하기」\n3. 「내 기록이 있어요」에서 ‘{name}’ 고르기\n👉 yadarank.com/ko',
};
