import { describe, expect, it } from 'vitest';
import { accrued, bondFlows, bondPrice, bondYield, couponsGrown, forwardRate, nextFactor, realisedYield, shortYield, worthAtSpots, worthOf, yieldOf } from '@/engine/investment/bonds';

describe('bonds', () => {
  it('prices a bond from table factors and exactly', () => {
    expect(bondPrice(60, 1000, 7, 16, 3)).toBeCloseTo(60 * 9.447 + 339, 6);
    expect(bondPrice(80, 1000, 8, 12)).toBeCloseTo(1000, 6);
    expect(worthOf(bondFlows(70, 1000, 5), 8)).toBeCloseTo(960.07, 2);
    expect(worthOf([100, 1100], 10)).toBeCloseTo(1000, 9);
  });
  it('finds the yield that gives the price back', () => {
    expect(bondYield(850, 80, 1000, 9)).toBeCloseTo(10.675, 3);
    expect(2 * bondYield(1120, 40, 1090, 20)).toBeCloseTo(6.953, 3);
    expect(2 * bondYield(1120, 40, 1000, 40)).toBeCloseTo(6.886, 3);
    expect(yieldOf(260, [...Array.from({ length: 9 }, () => 0), 1000])).toBeCloseTo((1000 / 260) ** 0.1 * 100 - 100, 6);
  });
  it('knows both short formulas', () => {
    expect(shortYield(1000, 90, 1100, 100 / 36)).toBeCloseTo(12, 9);
    expect(shortYield(850, 80, 1000, 9, 0.4)).toBeCloseTo(((80 + 150 / 9) / 910) * 100, 9);
  });
  it('realised yield equals the yield if coupons earn it', () => {
    expect(realisedYield(1000, 1000 + couponsGrown(100, 10, 2), 2)).toBeCloseTo(10, 9);
    expect(couponsGrown(80, 6, 3)).toBeCloseTo(80 * (1 + 1.06 + 1.1236), 9);
  });
  it('accrues, and reads rates for later years', () => {
    expect(accrued(45, 60, 180)).toBe(15);
    expect(forwardRate(10, 1, 11, 2)).toBeCloseTo(12.009, 3);
    expect(forwardRate(11, 2, 12, 3)).toBeCloseTo(14.027, 3);
    expect(forwardRate(8, 2, 9, 4)).toBeCloseTo((1.09 ** 2 / 1.08 - 1) * 100, 9);
    expect(worthAtSpots([120, 120, 1120], [10, 11, 12])).toBeCloseTo(1003.68, 1);
    expect(nextFactor(100 / 1.1 + 1100 / 1.21, 100, 1000, [1 / 1.1])).toBeCloseTo(1 / 1.21, 9);
  });
});
