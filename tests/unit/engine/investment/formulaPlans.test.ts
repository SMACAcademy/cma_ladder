import { describe, expect, it } from 'vitest';
import { averaging, buyAndHold, constantRatio, constantRupee, partFor, unitsToAverage, variableRatio } from '@/engine/investment/formulaPlans';

const zones = [{ upTo: 80, part: 70 }, { upTo: 120, part: 50 }, { upTo: Infinity, part: 30 }];

describe('formula plans', () => {
  it('constant rupee value: 100, 125, 100 with 1,000 in shares of 2,000', () => {
    const s = constantRupee([100, 125, 100], 2000, 1000);
    expect(s.map((x) => x.trade)).toEqual([1000, -250, 200]);
    expect(s.map((x) => x.total)).toEqual([2000, 2250, 2050]);
    expect(s[2]).toMatchObject({ before: 800, shares: 1000, safe: 1050 });
  });
  it('constant ratio: half in shares', () => {
    const s = constantRatio([100, 125, 100], 2000, 50);
    expect(s.map((x) => x.trade)).toEqual([1000, -125, 112.5]);
    expect(s[2]!.total).toBe(2025);
  });
  it('variable ratio by zones; holding gains nothing on a round trip', () => {
    expect([80, 80.5, 120, 121].map((p) => partFor(p, zones))).toEqual([70, 50, 50, 30]);
    const s = variableRatio([100, 125, 75], 2000, zones);
    // 1,250 + 1,000 = 2,250, of which 675 stay. At 75 they are 405, and the total is 1,980: 70% are 1,386.
    expect(s.map((x) => Math.round(x.shares))).toEqual([1000, 675, 1386]);
    expect(s[2]!.total).toBeCloseTo(1980, 9);
    expect(buyAndHold([100, 125, 100], 2000, 1000)).toBe(2000);
  });
  it('the same sum at each price costs less than the plain average price', () => {
    const a = averaging(6000, [100, 60, 75]);
    expect(a.units).toBe(240);
    expect(a.cost).toBe(75);
    expect(a.plain).toBeCloseTo(78.3333, 4);
    // 100 units at 50; at a price of 30, 150 more bring the average to 38.
    expect(unitsToAverage(100, 50, 30, 38)).toBe(150);
  });
});
