import { describe, expect, it } from 'vitest';
import { constantGrowth, growthOpportunities, hModel, hModelReturn, holdingValue, impliedGrowth, offeredReturn, plainFactors, staged } from '@/engine/investment/dividendValue';

/** Value of 2,000 dividends one by one. */
const byHand = (last: number, growth: (year: number) => number, k: number) => {
  let [d, v] = [last, 0];
  for (let t = 1; t <= 2000; t++) {
    d *= 1 + growth(t) / 100;
    v += d / (1 + k / 100) ** t;
  }
  return v;
};

describe('value by dividends', () => {
  it('a holding period', () => {
    expect(holdingValue([10], 100, plainFactors(10, 1))).toBeCloseTo(100, 9);
    expect(holdingValue([5, 6], 120, [0.9, 0.8])).toBeCloseTo(105.3, 9);
  });

  it('constant growth agrees with a long sum, and refuses growth at or above the required return', () => {
    expect(constantGrowth(5.3, 12, 6)).toBeCloseTo(byHand(5, () => 6, 12), 4);
    expect(constantGrowth(6, 12, 0)).toBe(50);
    expect(constantGrowth(6, 12, -3)).toBe(40);
    expect(() => constantGrowth(5, 12, 12)).toThrow(RangeError);
    expect(() => constantGrowth(5, 10, 12)).toThrow(RangeError);
  });

  it('stages agree with a long sum', () => {
    expect(staged(4, [20, 20, 20], 6, 14).value).toBeCloseTo(byHand(4, (t) => (t <= 3 ? 20 : 6), 14), 4);
    expect(staged(4, [20, 20, 15, 10], 5, 14).value).toBeCloseTo(byHand(4, (t) => [20, 20, 15, 10][t - 1] ?? 5, 14), 4);
    const s = staged(5, [10, 10], 5, 15, [0.87, 0.756], (x) => Math.round(x * 100) / 100);
    expect(s.dividends).toEqual([5.5, 6.05]);
    expect(s.next).toBe(6.35);
    expect(s.later).toBe(63.5);
    expect([s.presentDividends, s.presentLater]).toEqual([9.36, 48.01]);
    expect(s.value).toBeCloseTo(57.37, 9);
  });

  it('the H-model lies near the long sum with falling growth, and its return finds the way back', () => {
    const v = hModel(4, 18, 6, 4, 14);
    expect(v).toBeCloseTo((4 * 1.06 + 4 * 4 * 0.12) / 0.08, 9);
    const long = byHand(4, (t) => (t <= 8 ? 18 - (12 * t) / 8 : 6), 14);
    expect(Math.abs(v - long) / long).toBeLessThan(0.05);
    expect(hModelReturn(4, 18, 6, 4, v)).toBeCloseTo(14, 9);
    expect(hModel(4, 6, 6, 4, 14)).toBeCloseTo(constantGrowth(4.24, 14, 6), 9);
  });

  it('returns, growth and growth opportunities', () => {
    expect(offeredReturn(6, 120, 7)).toBeCloseTo(12, 9);
    const g = impliedGrowth(105, 5, 15);
    expect(constantGrowth(5 * (1 + g / 100), 15, g)).toBeCloseTo(105, 9);
    expect(growthOpportunities(200, 12, 12)).toBeCloseTo(100, 9);
  });
});
