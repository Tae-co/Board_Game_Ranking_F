// 한국어 조사를 앞 낱말의 받침에 맞춘다. 번역 문구의 {와}·{을}·{가} 자리를 채운다 (영어 문구에는 없다).
// 끝 글자가 한글이 아니면(영문·숫자·이모지) 받침이 없는 쪽으로 둔다.
const hasFinalConsonant = (word) => {
  const last = String(word ?? '').trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (Number.isNaN(code) || code < 0 || code > 11171) return false;
  return code % 28 !== 0;
};

export const fillJosa = (text, word) => text
  .replace('{와}', hasFinalConsonant(word) ? '과' : '와')
  .replace('{을}', hasFinalConsonant(word) ? '을' : '를')
  .replace('{가}', hasFinalConsonant(word) ? '이' : '가');
