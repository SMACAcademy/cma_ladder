import { describe, expect, it } from 'vitest';
import { claimWithAverage, costOfWorkingAllowed, estimatedStock, rateAfterPriceChange } from '@/engine/accounting/insuranceClaim';

describe('insurance claims', () => {
  it('cuts the loss only when too little is insured', () => {
    expect(claimWithAverage(180_000, 240_000, 160_000)).toBe(120_000);
    expect(claimWithAverage(180_000, 240_000, 240_000)).toBe(180_000);
    expect(claimWithAverage(180_000, 240_000, 500_000)).toBe(180_000);
    // A total loss brings the sum insured.
    expect(claimWithAverage(240_000, 240_000, 90_000)).toBe(90_000);
    expect(() => claimWithAverage(1, 0, 1)).toThrow(RangeError);
  });

  it('finds the new rate of gross profit from 100 of old sales', () => {
    // Sold 100, cost 75. Now sold 120, cost 90.
    expect(rateAfterPriceChange(25, 20, 20)).toBeCloseTo(25);
    // Sold 100, cost 80. Now sold 125, cost 88: profit 37 on 125.
    expect(rateAfterPriceChange(20, 25, 10)).toBeCloseTo((37 / 125) * 100);
  });

  it('estimates stock and the cost of working allowed', () => {
    expect(estimatedStock(50_000, 200_000, 240_000, 25)).toBe(70_000);
    const c = costOfWorkingAllowed({ spent: 20_000, saved: 90_000, rate: 20, netProfit: 60_000, insuredCharges: 90_000, uninsuredCharges: 50_000 });
    expect(c).toEqual({ tests: [20_000, 18_000, 15_000], allowed: 15_000 });
  });
});
