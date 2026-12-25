import { describe, expect, it } from 'vitest';
import { roundTo, toDecimals } from '@/engine/math/round';

describe('rounding halves as a student does', () => {
  it.each([
    [63.75, 1, '63.8'],
    [63.74999999999999, 1, '63.8'],
    [4.35, 1, '4.4'],
    [1.005, 2, '1.01'],
    [0.20625, 4, '0.2063'],
    [2.0249, 2, '2.02'],
    [63.7499, 1, '63.7'],
    [-1.25, 1, '-1.3'],
    [-0.001, 2, '0.00'],
    [7, 0, '7'],
  ])('%d to %d places is %s', (n, dp, text) => {
    expect(toDecimals(n, dp)).toBe(text);
    expect(roundTo(n, dp)).toBe(Number(text));
  });

  it('leaves large whole numbers alone', () => {
    for (const n of [98_76_54_321, 91_125_000_000_000, 2 ** 47 - 1, 2 ** 47 + 1, 2 ** 53 - 1]) expect(roundTo(n, 0)).toBe(n);
  });
});
