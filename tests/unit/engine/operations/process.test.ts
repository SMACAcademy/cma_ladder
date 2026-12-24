import { describe, expect, it } from 'vitest';
import { averageCost, cheapestAt, roomToFall, unitCost } from '@/engine/operations/process';

const HAND = { fixed: 0, variable: 10 };
const HALF = { fixed: 60_000, variable: 6 };
const AUTO = { fixed: 180_000, variable: 3 };

describe('ways of making', () => {
  it('unit cost falls towards the cost for each unit', () => {
    expect(unitCost(HALF, 10_000)).toBe(12);
    expect(unitCost(HALF, 60_000)).toBe(7);
    expect(unitCost(HAND, 5)).toBe(10);
  });

  it('finds the cheapest way at a volume', () => {
    // By hand up to 15,000, half automatic up to 40,000, automatic beyond.
    expect([14_999, 15_001, 39_999, 40_001].map((v) => cheapestAt([HAND, HALF, AUTO], v))).toEqual([0, 1, 1, 2]);
  });

  it('measures how far demand may fall', () => {
    expect(roomToFall(AUTO, HALF, 50_000)).toBe(20);
    expect(roomToFall(AUTO, HALF, 32_000)).toBe(-25);
  });

  it('weights demands by their chances', () => {
    const demands = [{ volume: 10_000, chance: 60 }, { volume: 60_000, chance: 40 }];
    expect(averageCost(HALF, demands)).toBeCloseTo(0.6 * 120_000 + 0.4 * 420_000, 6);
    // The costs are straight lines, so the cost at the average demand is the average cost.
    expect(averageCost(AUTO, demands)).toBeCloseTo(180_000 + 3 * 30_000, 6);
  });
});
