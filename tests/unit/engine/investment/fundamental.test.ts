import { describe, expect, it } from 'vitest';
import { assumedGrowth, diffusionIndex, drivers, equityReturn, expectedShareValue, forecastEps, lastingEps, nationalIncome, profitSwing, sustainableGrowth } from '@/engine/investment/fundamental';

describe('fundamental analysis', () => {
  it('counts a rise as one and no change as half', () => {
    expect(diffusionIndex([10, 20, 30, 40], [11, 20, 29, 41])).toBe(62.5);
    expect(diffusionIndex([1, 1], [2, 2])).toBe(100);
  });
  it('takes imports off', () => {
    expect(nationalIncome({ consumption: 60, investment: 30, government: 10, exports: 20, imports: 22 })).toBe(98);
  });
  it('the three drivers multiply to profit over equity', () => {
    const y = { sales: 500, profit: 40, assets: 400, equity: 160 };
    expect(drivers(y)).toEqual({ margin: 0.08, turnover: 1.25, multiplier: 2.5 });
    expect(equityReturn(drivers(y))).toBeCloseTo(25, 9);
  });
  it('growth is kept profit over book value', () => {
    expect(sustainableGrowth(20, 8, 100)).toBe(12);
  });
  it('fixed cost makes profit swing more than sales', () => {
    // Contribution 40, fixed 25: profit 15. At 90% of sales it is 36 - 25 = 11.
    expect(profitSwing(40, 25, 10)).toBeCloseTo(((15 - 11) / 15) * 100, 9);
  });
  it('earnings per share', () => {
    // 220 of sales, 12% = 26.4, less 6.4 = 20, after 25% tax 15, over 5 shares.
    expect(forecastEps({ sales: 200, growthPct: 10, marginPct: 12, interest: 6.4, taxPct: 25, shares: 5 })).toBeCloseTo(3, 9);
    expect(lastingEps(100, 40, 20, 25, 10)).toBe(8.5);
  });
  it('expected value takes each outlook with its own multiple', () => {
    expect(expectedShareValue([{ chance: 0.5, eps: 10, multiple: 20 }, { chance: 0.5, eps: 6, multiple: 10 }])).toBe(130);
  });
  it('growth in the price brings the holder the required return', () => {
    const g = assumedGrowth(500, 12, 20, 25, 2) / 100;
    expect(25 * (1 + g) ** 2 * 20).toBeCloseTo(500 * 1.12 ** 2, 6);
  });
});
