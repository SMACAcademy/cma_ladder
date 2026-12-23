import { describe, expect, it } from 'vitest';
import { costOfEquity, debtAfterTax, dupont, eva, residualIncome, roi, wacc } from '@/engine/costing/divisions';

describe('measures of a division', () => {
  it('return on investment and residual income', () => {
    expect(roi(90_000, 6_00_000)).toBe(15);
    expect(residualIncome(90_000, 6_00_000, 12)).toBe(18_000);
    expect(residualIncome(60_000, 6_00_000, 12)).toBe(-12_000);
  });
  it('three factors multiply to net profit on equity', () => {
    const d = dupont({ netProfit: 48_000, sales: 8_00_000, assets: 4_00_000, equity: 1_60_000 });
    expect([d.margin, d.turnover, d.multiplier]).toEqual([6, 2, 2.5]);
    expect(d.roe).toBeCloseTo((100 * 48_000) / 1_60_000, 9);
  });
  it('cost of capital and economic value added', () => {
    expect(costOfEquity(7, 1.2, 12)).toBeCloseTo(13, 9);
    expect(debtAfterTax(10, 30)).toBeCloseTo(7, 9);
    // 600 at 13 and 400 at 7: 78 + 28 = 106 on 1,000.
    const rate = wacc([{ amount: 600, cost: 13 }, { amount: 400, cost: 7 }]);
    expect(rate).toBeCloseTo(10.6, 9);
    expect(eva(150, 1000, rate)).toBeCloseTo(44, 9);
  });
  it('refuses a base of nothing', () => {
    expect(() => roi(1, 0)).toThrow(RangeError);
    expect(() => dupont({ netProfit: 1, sales: 0, assets: 1, equity: 1 })).toThrow(RangeError);
    expect(() => wacc([])).toThrow(RangeError);
  });
});
