import { describe, expect, it } from 'vitest';
import { activityCharges, capacityCost, chargesByPool, driverRate } from '@/engine/costing/abc';

describe('activity based costing', () => {
  it('divides the cost of a pool by its driver', () => {
    expect(driverRate(84_000, 120)).toBe(700);
    expect(() => driverRate(100, 0)).toThrow(RangeError);
  });

  it('charges each object for its own use, and charges out every rupee', () => {
    // Set-ups 60,000 for 10 + 20; orders 18,000 for 45 + 15.
    const pools = [{ cost: 60_000, use: [10, 20] }, { cost: 18_000, use: [45, 15] }];
    expect(chargesByPool(pools)).toEqual([[20_000, 40_000], [13_500, 4500]]);
    expect(activityCharges(pools)).toEqual([33_500, 44_500]);
    expect(activityCharges([])).toEqual([]);
  });

  it('splits an activity between used and unused capacity', () => {
    // Four clerks at 2,10,000 for 12,000 claims, forms 5 a claim, 9,600 handled.
    const c = capacityCost({ committed: 840_000, flexiblePerUnit: 5, practical: 12_000, used: 9600 });
    expect(c).toEqual({ fixedRate: 70, rate: 75, usedCost: 720_000, unusedUnits: 2400, unusedCost: 168_000, supplied: 888_000 });
    expect(c.usedCost + c.unusedCost).toBe(c.supplied);
    expect(() => capacityCost({ committed: 1, flexiblePerUnit: 0, practical: 10, used: 11 })).toThrow(RangeError);
  });
});
