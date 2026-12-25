import { describe, expect, it } from 'vitest';
import { bestRun, bestWholeRuns, runPlan, storedShare } from '@/engine/operations/runs';

const run = { use: 40, make: 100, days: 300, setUp: 900, hold: 9 };

describe('production runs', () => {
  it('plain batch: set-up and carrying cost are equal at the best size', () => {
    const r = { use: 40, days: 300, setUp: 900, hold: 6 };
    const q = bestRun(r);
    expect(q).toBeCloseTo(Math.sqrt((2 * 12_000 * 900) / 6), 9);
    const p = runPlan(r, q);
    expect(p.setUp).toBeCloseTo(p.hold, 6);
    expect(p.making).toBe(0);
  });

  it('gradual receipt: a larger batch, found again by trying all sizes', () => {
    expect(storedShare(run)).toBe(0.6);
    expect(bestRun(run)).toBe(2000);
    let best = { q: 0, total: Infinity };
    for (let q = 100; q <= 5000; q += 10) {
      const { total } = runPlan(run, q);
      if (total < best.total) best = { q, total };
    }
    expect(best.q).toBe(2000);
    expect(best.total).toBe(10_800);
  });

  it('the rhythm: the stock grows while the run lasts and is used up afterwards', () => {
    const p = runPlan(run, 2000);
    expect(p).toMatchObject({ runs: 6, cycle: 50, making: 20, free: 30, highest: 1200 });
    // Day by day.
    let [stock, top] = [0, 0];
    for (let day = 1; day <= 50; day++) {
      stock += (day <= 20 ? 100 : 0) - 40;
      top = Math.max(top, stock);
    }
    expect([stock, top]).toEqual([0, 1200]);
  });

  it('refuses a machine that cannot keep up with demand', () => {
    expect(() => bestRun({ ...run, make: 40 })).toThrow(RangeError);
  });

  it('whole numbers of runs', () => {
    const cost = (n: number) => n * 500 + (12_000 * 4) / (2 * n);
    const b = bestWholeRuns(12_000, 500, 4);
    expect(b).toEqual({ runs: 7, total: cost(7) });
    for (let n = 1; n <= 40; n++) expect(cost(n)).toBeGreaterThanOrEqual(b.total);
  });
});
