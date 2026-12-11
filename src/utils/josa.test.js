import { describe, it, expect } from 'vitest';
import { fillJosa } from './josa';

describe('fillJosa', () => {
  it('받침이 있으면 과·을, 없으면 와·를', () => {
    expect(fillJosa('{와}', '지훈')).toBe('과');
    expect(fillJosa('{와}', '민수')).toBe('와');
    expect(fillJosa('{을}', '카탄방')).toBe('을');
    expect(fillJosa('{을}', '스플렌더')).toBe('를');
    expect(fillJosa('{가}', '하늘')).toBe('이');
    expect(fillJosa('{가}', '민수')).toBe('가');
  });

  it('한글로 끝나지 않으면 받침 없는 쪽', () => {
    expect(fillJosa('{와}', 'Tom')).toBe('와');
    expect(fillJosa('{을}', '방 2')).toBe('를');
  });

  it('영어 문구처럼 자리가 없으면 그대로', () => {
    expect(fillJosa('Tap "{room}"', '카탄방')).toBe('Tap "{room}"');
  });
});
