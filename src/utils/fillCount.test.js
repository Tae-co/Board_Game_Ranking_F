import { describe, it, expect } from 'vitest';
import { fillCount } from './fillCount';

describe('fillCount', () => {
  it('1이면 영어 games를 game으로', () => {
    expect(fillCount('{n} games move', 1)).toBe('1 game move');
    expect(fillCount('{n} games move', 2)).toBe('2 games move');
    expect(fillCount('{n} games', 11)).toBe('11 games');
  });
  it('다른 자리 이름도 채운다', () => {
    expect(fillCount('3 players ({m} guests)', 1, '{m}')).toBe('3 players (1 guest)');
  });
  it('한국어는 그대로', () => {
    expect(fillCount('{n}판', 1)).toBe('1판');
  });
});
