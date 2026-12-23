import { describe, expect, it } from 'vitest';
import { batchPlan, economicBatch } from '@/engine/costing/batch';

describe('economic batch quantity', () => {
  it('is the size at which set-up and carrying cost are equal', () => {
    expect(economicBatch(10_000, 400, 8)).toBe(1000);
    const plan = batchPlan(10_000, 400, 8, 1000);
    expect(plan).toEqual({ batches: 10, setUp: 4000, carrying: 4000, total: 8000 });
  });

  it('costs less than any other size', () => {
    const best = batchPlan(24_000, 300, 9, economicBatch(24_000, 300, 9)).total;
    for (const size of [400, 800, 1200, 1300, 2000, 6000]) expect(batchPlan(24_000, 300, 9, size).total).toBeGreaterThan(best);
  });

  it('grows with the square root of demand', () => {
    expect(economicBatch(40_000, 400, 8)).toBe(2000);
  });

  it('refuses figures that make no sense', () => {
    expect(() => economicBatch(0, 1, 1)).toThrow(RangeError);
    expect(() => batchPlan(100, 10, 1, -5)).toThrow(RangeError);
  });
});
