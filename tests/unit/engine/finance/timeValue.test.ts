import { describe, expect, it } from 'vitest';
import {
  balanceAfter, compoundGrowth, costWithFee, deferredAnnuityPv, depositFor, doublingBy69, doublingBy72, equalPrincipalSchedule, futureWorth, growingAnnuityPv, loanSchedule, presentWorth, realRate,
} from '@/engine/finance/timeValue';

describe('streams', () => {
  it('uneven flows: moved to year 0 or to the last year they stay one value', () => {
    // 1,100 ÷ 1.1 + 2,420 ÷ 1.21 = 3,000; forward 1,210 + 2,420 = 3,630 = 3,000 × 1.21.
    expect(presentWorth([1100, 2420], 10)).toBeCloseTo(3000, 9);
    expect(futureWorth([1100, 2420], 10)).toBeCloseTo(3630, 9);
  });
  it('a delayed annuity is the long one less the payments that never come', () => {
    const flows = [0, 0, 0, 500, 500, 500, 500];
    expect(deferredAnnuityPv(500, 12, 4, 3)).toBeCloseTo(presentWorth(flows, 12), 9);
  });
  it('a growing annuity adds up year by year, also when growth meets the rate', () => {
    for (const [r, g] of [[12, 5], [8, 8], [10, 14]] as const) {
      const flows = Array.from({ length: 9 }, (_, i) => 1000 * (1 + g / 100) ** i);
      expect(growingAnnuityPv(1000, r, g, 9)).toBeCloseTo(presentWorth(flows, r), 6);
    }
  });
});

describe('loans', () => {
  it('₹ 4,64,100 at 10% over 4 years takes ₹ 1,46,410 a year', () => {
    const s = loanSchedule(464_100, 10, 4);
    expect(s.map((x) => x.payment)).toEqual([146_410, 146_410, 146_410, 146_410]);
    expect(s.map((x) => x.interest)).toEqual([46_410, 36_410, 25_410, 13_310]);
    expect(s.at(-1)!.closing).toBe(0);
    expect(balanceAfter(146_410, 10, 4, 1)).toBeCloseTo(s[0]!.closing, 6);
    expect(balanceAfter(146_410, 10, 4, 4)).toBe(0);
  });
  it('rounding is cleared in the last year', () => {
    const s = loanSchedule(100_000, 13, 5);
    expect(s.reduce((t, x) => t + x.principal, 0)).toBe(100_000);
    expect(Math.abs(s.at(-1)!.payment - s[0]!.payment)).toBeLessThanOrEqual(5);
  });
  it('equal parts of the loan: interest falls by the same sum each year', () => {
    expect(equalPrincipalSchedule(400_000, 10, 4).map((x) => x.interest)).toEqual([40_000, 30_000, 20_000, 10_000]);
  });
});

describe('saving and rates', () => {
  it('the deposits and the money in hand grow to the target', () => {
    const [end, start] = [depositFor(500_000, 100_000, 8, 5), depositFor(500_000, 100_000, 8, 5, true)];
    const grow = (d: number, first: number) => [1, 2, 3, 4, 5].reduce((f) => (f + d * first) * 1.08 + d * (1 - first), 100_000);
    expect(grow(end, 0)).toBeCloseTo(500_000, 4);
    expect(grow(start, 1)).toBeCloseTo(500_000, 4);
  });
  it('rates', () => {
    expect(realRate(12, 5)).toBeCloseTo(6.6667, 4);
    expect(costWithFee(100_000, 12, 4000)).toBeCloseTo(16.6667, 4);
    expect(compoundGrowth(100, 144, 2)).toBeCloseTo(20, 9);
    expect(doublingBy72(12)).toBe(6);
    expect(doublingBy69(12)).toBeCloseTo(6.1, 9);
  });
});
