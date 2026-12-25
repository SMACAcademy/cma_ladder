import { describe, expect, it } from 'vitest';
import { cutSets, floatsWith, giveBack, leastCosts } from '@/engine/operations/crashPlans';
import { cheapestPlans, type CrashJob } from '@/engine/operations/crashing';
import { schedule } from '@/engine/operations/network';

const job = (id: string, after: string, time: number, most: number, slope: number): CrashJob => ({ id, after: after === '' ? [] : after.split(''), time, most, slope });
// Two paths, A–B–D (15) and A–C–D (13).
const small = [job('A', '', 4, 1, 900), job('B', 'A', 7, 3, 300), job('C', 'A', 5, 2, 400), job('D', 'BC', 4, 1, 800)];
const three = [job('A', '', 6, 2, 500), job('B', 'A', 7, 2, 300), job('C', 'A', 5, 1, 200), job('D', 'B', 6, 2, 700), job('E', 'BC', 7, 2, 250), job('F', 'DE', 5, 1, 1100)];

describe('crashPlans', () => {
  it('worked by hand: B first, then B with C, then a shared step', () => {
    // 14 and 13: B alone, 300 each. 12: B with C, 700. 11: D, 800. 10: A, 900.
    expect(leastCosts(small).map((p) => [p.duration, p.extra])).toEqual([[15, 0], [14, 300], [13, 600], [12, 1300], [11, 2100], [10, 3000]]);
    expect(leastCosts(small).at(-1)?.cut).toEqual([1, 3, 1, 1]);
  });
  it('gives the same as the brute force over schedules', () => {
    for (const jobs of [small, three]) expect(leastCosts(jobs).map(({ duration, extra }) => ({ duration, extra }))).toEqual(cheapestPlans(jobs).map(({ duration, extra }) => ({ duration, extra })));
  });
  it('finds the sets that cut every path, and leaves out those with an activity too many', () => {
    const paths = [['A', 'B', 'D'], ['A', 'C', 'D']];
    expect(cutSets(paths, { A: 900, B: 300, C: 400, D: 800 })).toEqual([{ ids: ['B', 'C'], cost: 700 }, { ids: ['D'], cost: 800 }, { ids: ['A'], cost: 900 }]);
  });
  it('floats agree with the schedule', () => {
    for (const jobs of [small, three]) for (const full of [0, 1]) {
      const now = jobs.map((j) => ({ ...j, time: j.time - full * j.most }));
      expect(floatsWith(jobs, now.map((j) => j.time))).toEqual(schedule(now).rows.map((r) => r.ls - r.es));
    }
  });
  it('gives days back at the shortest length: C keeps one of its two', () => {
    const back = giveBack(small);
    expect(back).toEqual({ steps: [{ id: 'C', float: 1, days: 1, saved: 400 }], cut: [1, 3, 1, 1], extra: 3000 });
    expect(back.extra).toBe(leastCosts(small).at(-1)?.extra);
  });
});
