import { describe, expect, it } from 'vitest';
import { afterExitLoad, expenseRatio, growthOf, navOf, neededReturn, priceWithFrontLoad, reinvested, rupeeWeighted, timeWeighted, unitReturn, withBonus, yearlyCompound, yearlySimple } from '@/engine/investment/navReturns';

describe('units of a fund', () => {
  it('NAV and loads', () => {
    expect(navOf([480, 12, 8], [6, 4], 20)).toBe(24.5);
    expect(afterExitLoad(50, 1)).toBeCloseTo(49.5, 9);
    expect(priceWithFrontLoad(19, 5)).toBeCloseTo(20, 9);
    expect(priceWithFrontLoad(19, 5) * 0.95).toBeCloseTo(19, 9);
  });
  it('returns of a period and of a year', () => {
    expect(unitReturn(40, 41, 2)).toBeCloseTo(7.5, 9);
    expect(yearlySimple(3, 73, 365)).toBeCloseTo(15, 9);
    expect(yearlyCompound(21, 2)).toBeCloseTo(10, 9);
  });
  it('new units', () => {
    expect(reinvested(100, 2, 25)).toBeCloseTo(108, 9);
    expect(withBonus(600, 1, 3)).toBeCloseTo(800, 9);
    // A payout that buys units at the same day's NAV leaves the wealth as it was.
    expect(reinvested(100, 2, 25) * 25).toBeCloseTo(100 * 27, 9);
  });
  it('expenses', () => {
    expect(expenseRatio(3, 90, 110)).toBeCloseTo(3, 9);
    // 100 paid, 95 at work: 95 × (20 − 1)% = 18.05.
    expect(0.95 * (neededReturn(18.05, 5, 1) - 1)).toBeCloseTo(18.05, 9);
  });
});

describe('two returns over several periods', () => {
  it('links stages', () => {
    expect(growthOf([{ start: 100, end: 120 }, { start: 200, end: 180 }])).toBeCloseTo(1.08, 9);
    expect(timeWeighted([{ start: 100, end: 110 }, { start: 50, end: 55 }])).toBeCloseTo(10, 9);
    expect(timeWeighted([{ start: 100, end: 110 }, { start: 50, end: 55 }], 1)).toBeCloseTo(21, 9);
  });
  it('finds the rate of the flows, above and below nil', () => {
    expect(rupeeWeighted([-100, -100, 231])).toBeCloseTo(10, 6);
    expect(rupeeWeighted([-100, 60, 72])).toBeCloseTo(20, 6);
    expect(rupeeWeighted([-100, -100, 171])).toBeCloseTo(-10, 6);
    // Without flows in between both returns agree.
    expect(rupeeWeighted([-100, 0, 144])).toBeCloseTo(timeWeighted([{ start: 100, end: 144 }], 2), 6);
  });
});
