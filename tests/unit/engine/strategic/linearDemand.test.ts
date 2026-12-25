import { describe, expect, it } from 'vitest';
import { bestPrice, bestUnits, contributionAt, demandThrough, priceFor, unitsAt } from '@/engine/strategic/linearDemand';

describe('straight-line demand', () => {
  const d = demandThrough(2400, 6000, 2200, 7000);
  it('goes through both points', () => {
    expect(d).toEqual({ top: 3600, perRupee: 5 });
    expect([priceFor(d, 6000), unitsAt(d, 2200), unitsAt(d, 4000)]).toEqual([2400, 7000, 0]);
  });
  it('finds the best output: no other output earns more', () => {
    for (const mc of [0, 900, 1400, 2200]) {
      const best = contributionAt(d, bestUnits(d, mc), mc);
      for (let q = 0; q <= 18_000; q += 50) expect(contributionAt(d, q, mc)).toBeLessThanOrEqual(best + 1e-6);
    }
    expect([bestUnits(d, 1400), bestPrice(d, 1400)]).toEqual([5500, 2500]);
    // The price moves by half of a change in marginal cost.
    expect(bestPrice(d, 1500) - bestPrice(d, 1400)).toBe(50);
  });
  it('stops at a limit, and sells nothing when cost is too high', () => {
    expect([bestUnits(d, 1400, 5000), bestPrice(d, 1400, 5000)]).toEqual([5000, 2600]);
    expect(bestUnits(d, 4000)).toBe(0);
  });
  it('refuses demand that rises with the price', () => {
    expect(() => demandThrough(100, 50, 120, 60)).toThrow();
    expect(() => demandThrough(100, 50, 100, 60)).toThrow();
  });
});
