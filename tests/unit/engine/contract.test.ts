import { describe, expect, it } from 'vitest';
import { contractWip, escalation, estimatedProfit, notionalProfit, profitTaken, thirdsTaken } from '@/engine/costing/contract';

describe('profit on an incomplete contract', () => {
  it('finds notional profit from work certified and uncertified', () => {
    expect(notionalProfit(500_000, 20_000, 430_000)).toBe(90_000);
    expect(notionalProfit(300_000, 0, 340_000)).toBe(-40_000);
  });

  it('takes nothing, one-third or two-thirds as the work goes on', () => {
    expect([24, 25, 49, 50, 80].map((c) => thirdsTaken(c, 100))).toEqual([0, 1, 1, 2, 2]);
    // 90,000 x 2/3 x 80% = 48,000; x 1/3 x 80% = 24,000.
    expect(profitTaken({ notional: 90_000, certified: 500_000, price: 900_000, cash: 400_000 })).toEqual({ taken: 48_000, reserve: 42_000 });
    expect(profitTaken({ notional: 90_000, certified: 500_000, price: 1_500_000, cash: 400_000 })).toEqual({ taken: 24_000, reserve: 66_000 });
    expect(profitTaken({ notional: 90_000, certified: 500_000, price: 2_500_000, cash: 400_000 })).toEqual({ taken: 0, reserve: 90_000 });
  });

  it('takes a loss in full at any stage', () => {
    expect(profitTaken({ notional: -40_000, certified: 300_000, price: 3_000_000, cash: 200_000 })).toEqual({ taken: -40_000, reserve: 0 });
  });

  it('shares out an estimated profit in four ways', () => {
    // Price 10,00,000; cost 6,00,000 + 2,00,000; profit 2,00,000. Certified 8,00,000, cash 7,20,000.
    const r = estimatedProfit({ price: 1_000_000, costToDate: 600_000, costToCome: 200_000, certified: 800_000, cash: 720_000 });
    expect(r).toMatchObject({ totalCost: 800_000, total: 200_000, byWork: 160_000, byCost: 150_000 });
    expect(r.byWorkAndCash).toBeCloseTo(144_000, 6);
    expect(r.byCostAndCash).toBeCloseTo(135_000, 6);
  });
});

describe('price and balance sheet', () => {
  it('works an escalation clause from the cost at old prices', () => {
    // 1,20,000 spent after a 20% rise was 1,00,000. Beyond 5% the rise is 15,000; 40% of it is 6,000.
    expect(escalation(120_000, 20, 5, 40)).toBe(6000);
    expect(escalation(104_000, 4, 5, 40)).toBe(0);
  });

  it('shows work in progress at cost plus the profit taken, less cash', () => {
    const { taken, reserve } = profitTaken({ notional: 90_000, certified: 500_000, price: 900_000, cash: 400_000 });
    expect(contractWip(500_000, 20_000, reserve, 400_000)).toBe(430_000 + taken - 400_000);
  });

  it('refuses figures that make no sense', () => {
    expect(() => notionalProfit(NaN, 0, 0)).toThrow(RangeError);
    expect(() => thirdsTaken(10, 0)).toThrow(RangeError);
    expect(() => profitTaken({ notional: 1, certified: 100, price: 200, cash: 150 })).toThrow(RangeError);
    expect(() => escalation(-1, 10, 5, 50)).toThrow(RangeError);
  });
});
