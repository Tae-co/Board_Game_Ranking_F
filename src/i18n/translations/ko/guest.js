// 게스트 플레이어 (docs/plans/guest-player.md). 문구는 docs/marketing/guest-player-copy.md 의 바꿀 말 기준
export default {
  // 게임방 랭킹 탭의 게스트 영역
  sectionTitle: '게스트',
  tag: '게스트',
  matchCount: '{n}판',
  invite: '초대하기',
  add: '+ 게스트 추가',
  scoreNote: '게스트도 점수가 쌓여 랭킹에 나와요. 친구가 가입해서 이어받으면 점수와 판을 그대로 가져가요',
  scoreSheetNote: '게스트도 회원처럼 점수가 바뀌어요',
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
  addInfoScore: '게스트도 회원처럼 점수가 쌓이고 랭킹에 나와요',
  addInfoClaim: '친구를 초대하면 점수와 기록을 그대로 가져갈 수 있어요',
  addButton: '추가하고 선택',
  adding: '추가하는 중...',
  nameTaken: '이 게임방에 이미 있는 게스트예요. 목록에서 골라 주세요',
  nameIsMember: '이 게임방 멤버와 같은 이름이에요. 다른 이름을 써 주세요',
  nameInvalid: '2~20자, 한글·영문·숫자·이모지만 쓸 수 있어요',
  saveFailed: '저장하지 못했어요. 다시 눌러 주세요',

  // 저장 직후 결과 배너
  resultPiled: '{name} 님 기록이 {n}판 쌓였어요',
  resultClaimHint: '초대하면 점수 {score}점과 기록을 그대로 가져갈 수 있어요',
  inviteGuest: '{name} 님 초대하기',

  // 매치기록
  matchPlayers: '{n}명 (게스트 {m})',

  // 이어받기 (요청하는 사람)
  askTitle: '가입 전에 같이 한 판이 있나요?',
  askDesc: '게스트로 쌓인 점수와 기록을 그대로 가져올 수 있어요. 이 게임방에서 첫 판을 하기 전에만 할 수 있어요',
  claimLink: '내 기록이 있어요',
  sheetTitle: '어느 기록이 내 거예요?',
  sheetDesc: '어드민이 승인하면 그 게스트의 점수와 판이 그대로 내 것이 돼요. 다른 사람 점수는 바뀌지 않아요',
  sheetItem: '{score}점 · {n}판 · 마지막 {date}',
  sheetItemNone: '아직 기록 없음',
  sheetPending: '다른 사람이 요청 중이에요',
  sheetButton: '{name} 기록 요청하기',
  sheetPick: '기록을 골라 주세요',
  alreadyPlayed: '이 게임방에서 이미 게임을 해서 기록을 가져올 수 없어요',
  requestedTitle: '‘{name}’ 기록을 요청했어요',
  requestedDesc: '어드민이 승인하면 {score}점과 {n}판이 내 것이 돼요. 알림이 따로 없으니 어드민에게 알려 주세요',
  requestedToast: '요청을 보냈어요',
  rejected: '‘{name}’ 기록 요청이 거절됐어요',
  rejectedAction: '다른 기록 고르기',

  // 이어받기 (커뮤니티 어드민)
  requestLabel: '기록 가져가기 요청',
  requestTitle: '{requester} 님이 ‘{guest}’ 기록({score}점 · {n}판)을 자기 기록이라고 해요',
  requestDesc: '같이 한 친구가 맞는지 확인해 주세요',
  requestsTitle: '기록 가져가기 요청 {n}건',
  requestsSummary: '{requester} 님 → ‘{guest}’ 외 {m}건',
  requestsHint: '눌러서 하나씩 확인해 주세요',
  requestsSheetDesc: '같이 한 친구가 맞는지 확인해 주세요. 오래된 요청부터 보여요',
  requestsItem: '{requester} 님 → ‘{guest}’',
  requestsItemSub: '{score}점 · {n}판',
  reject: '거절',
  approve: '승인',
  cancel: '취소',
  confirmTitle: '‘{guest}’ 기록을 {requester} 님에게 넘길까요?',
  confirmDesc: '{score}점과 {n}판이 그대로 {requester} 님 것이 되고 게스트 ‘{guest}’는 랭킹에서 사라져요. 다른 사람 점수는 바뀌지 않아요. 되돌릴 수 없어요.',
  close: '닫기',
  claimFailedLeft: '{requester} 님이 게임방을 나가서 승인할 수 없어요. 거절해 주세요',
  claimFailedPlayed: '{requester} 님이 이 게임방에서 이미 게임을 해서 기록을 넘길 수 없어요. 거절해 주세요',
  claimFailedDecided: '이미 처리된 요청이에요',
  approvedToast: '{requester} 님에게 기록을 넘겼어요',

  // 커뮤니티 로비 게임방 카드
  requestBadge: '요청 {n}',

  // 초대 공유 (기기 공유 시트)
  shareText: '「{community}」에 {name} 님 기록이 {n}판 쌓였어요!\n1. YadaRank 앱에서 초대 코드 {code} 입력\n2. 게임방 「{room}」에서 참가하기\n3. ‘내 기록이 있어요’ 누르기\n👉 yadarank.com/ko',
};
