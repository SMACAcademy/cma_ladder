import { describe, expect, it } from 'vitest';
import { eoq, planCost, stockLevels, stockTurnover } from '@/engine/costing/material';

describe('order size', () => {
  it('works a hand example', () => {
    // 2 x 9,600 x 75 / 4 = 3,60,000; its root is 600.
    expect(eoq(9600, 75, 4)).toBe(600);
  });
  it('gives the lowest cost of ordering and carrying, where the two are equal', () => {
    const at = (lot: number) => planCost({ demand: 9600, lot, perOrder: 75, price: 40, carryPct: 10 });
    const best = at(600);
    expect(best).toEqual({ orders: 16, purchase: 384_000, ordering: 1200, carrying: 1200, total: 386_400 });
    for (const lot of [400, 500, 590, 610, 800, 1200]) expect(at(lot).total).toBeGreaterThan(best.total);
  });
  it('refuses a carrying cost or a lot of nothing', () => {
    expect(() => eoq(100, 10, 0)).toThrow(RangeError);
    expect(() => planCost({ demand: 100, lot: 0, perOrder: 1, price: 1, carryPct: 1 })).toThrow(RangeError);
  });
});

describe('stock levels', () => {
  it('works a hand example', () => {
    // Reorder 90 x 7 = 630; minimum 630 - 60 x 5 = 330; maximum 630 + 800 - 30 x 3 = 1,340; average 835.
    expect(stockLevels({ min: 30, normal: 60, max: 90 }, { min: 3, normal: 5, max: 7 }, 800)).toEqual({ reorder: 630, minimum: 330, maximum: 1340, average: 835 });
  });
  it('refuses a range that falls', () => {
    expect(() => stockLevels({ min: 70, normal: 60, max: 90 }, { min: 3, normal: 5, max: 7 }, 800)).toThrow(RangeError);
  });
});

describe('stock turnover', () => {
  it('works a hand example', () => {
    // Used 20,000 + 1,30,000 - 30,000 = 1,20,000; average 25,000.
    expect(stockTurnover(20_000, 130_000, 30_000)).toEqual({ consumed: 120_000, average: 25_000, times: 4.8 });
  });
  it('refuses stock that is never held', () => expect(() => stockTurnover(0, 100, 0)).toThrow(RangeError));
});
