// 문구의 {n}(또는 key) 자리를 숫자로 채운다. 영어 문구는 "{n} games"·"{m} guests"처럼 복수로 쓰므로
// 1이면 단수로 바꾼다 (한국어 "판"·"명"은 그대로)
export const fillCount = (text, n, key = '{n}') => {
  const filled = text.replaceAll(key, n);
  return Number(n) === 1 ? filled.replace(/\b1 (game|guest)s\b/g, '1 $1') : filled;
};
