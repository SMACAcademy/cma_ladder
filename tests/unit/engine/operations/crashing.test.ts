import { describe, expect, it } from 'vitest';
import { cheapestPlans, costSlope, crashByDays, type CrashJob } from '@/engine/operations/crashing';

/** Two paths, A–C (11) and B–C (9). */
const JOBS: CrashJob[] = [
  { id: 'A', time: 6, after: [], slope: 200, most: 3 },
  { id: 'B', time: 4, after: [], slope: 300, most: 1 },
  { id: 'C', time: 5, after: ['A', 'B'], slope: 450, most: 2 },
];

describe('shortening a project', () => {
  it('finds the slope', () => {
    expect(costSlope({ time: 8, cost: 1200, crashTime: 5, crashCost: 2100 })).toBe(300);
    expect(() => costSlope({ time: 5, cost: 1, crashTime: 5, crashCost: 2 })).toThrow(RangeError);
  });

  it('takes the cheapest day first, and then the cheapest set over all critical paths', () => {
    // Days 1 and 2 on A at 200. Both paths are then 9: C at 450 beats A with B at 500. C twice, then A with B once.
    const { steps, tie } = crashByDays(JOBS);
    expect(steps.map((s) => [s.ids.join('+'), s.cost, s.duration])).toEqual([['A', 200, 10], ['A', 200, 9], ['C', 450, 8], ['C', 450, 7], ['A+B', 500, 6]]);
    expect(tie).toBe(false);
  });

  it('agrees with a trial of every combination', () => {
    const plans = cheapestPlans(JOBS);
    expect(plans.map((p) => [p.duration, p.extra])).toEqual([[11, 0], [10, 200], [9, 400], [8, 850], [7, 1300], [6, 1800]]);
    expect(plans.at(-1)!.cut).toEqual([3, 1, 2]);
  });
});
