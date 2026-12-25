import { describe, expect, it } from 'vitest';
import { asFullyPaid, dilution, exRightsPrice, freeShares, rightsFactor, weightedShares } from '@/engine/accounting/earningsPerShare';

describe('earnings per share', () => {
  it('weights issues and buy-backs by the months that remain', () => {
    // 1,20,000 + 60,000 × 8/12 − 24,000 × 3/12
    expect(weightedShares(120_000, [{ shares: 60_000, months: 8 }, { shares: -24_000, months: 3 }])).toBe(154_000);
    expect(asFullyPaid(50_000, 4, 10)).toBe(20_000);
  });
  it('finds the price and the factor of a rights issue', () => {
    // (3 × 60 + 1 × 40) ÷ 4 = 55
    const t = { market: 60, price: 40, offered: 1, held: 3 };
    expect(exRightsPrice(t)).toBe(55);
    expect(rightsFactor(t)).toBeCloseTo(12 / 11, 12);
  });
  it('counts only the shares that options bring in for nothing', () => {
    expect(freeShares(80_000, 90, 120)).toBe(20_000);
    expect(freeShares(80_000, 130, 120)).toBe(0);
  });
  it('tests the series in order and stops at one that would raise the figure', () => {
    // Basic 5. Options nil, debentures 2.80, preference shares 4.90.
    const d = dilution(5_000_000, 1_000_000, [
      { id: 'pref', earnings: 980_000, shares: 200_000 },
      { id: 'debt', earnings: 1_120_000, shares: 400_000 },
      { id: 'options', earnings: 0, shares: 30_000 },
    ]);
    expect(d.basic).toBe(5);
    expect(d.steps.map((s) => [s.id, s.dilutive])).toEqual([['options', true], ['debt', true], ['pref', false]]);
    expect([d.earnings, d.shares]).toEqual([6_120_000, 1_430_000]);
    expect(d.diluted).toBeCloseTo(4.27972, 5);
  });
  it('takes in no share that would lower a loss per share', () => {
    const d = dilution(-300_000, 100_000, [{ id: 'options', earnings: 0, shares: 20_000 }]);
    expect(d.diluted).toBe(-3);
    expect(d.steps[0]?.dilutive).toBe(false);
  });
});
