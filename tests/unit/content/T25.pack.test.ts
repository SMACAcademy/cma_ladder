import { describe, expect, it } from 'vitest';
import { DIRECT, FLOATS, JOBS, PER_DAY, PLAN, STEPS, WORKERS, pack, totalAfter } from '@/content/T/T25.pack';
import { templates } from '@/generators/T/T25';
import { packSuite } from './C01.suite';
import { plans, top } from './T25.kit';

describe('T25 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the floats of the playground hold', () => {
    expect(PLAN.duration).toBe(16);
    expect(FLOATS.map((f) => [f.id, f.total, f.free, f.independent])).toEqual([
      ['A', 0, 0, 0], ['B', 4, 0, 0], ['C', 0, 0, 0], ['D', 5, 5, 1], ['E', 4, 0, 0], ['F', 0, 0, 0], ['G', 4, 4, 0],
    ]);
  });

  it('the peak falls from 13 workers on day 6 to 9, and day 11 needs 7', () => {
    const bars = PLAN.rows.map((r) => ({ id: r.id, start: r.es, time: r.time, need: WORKERS[r.id]! }));
    const on = (day: number) => bars.filter((b) => b.start < day && day <= b.start + b.time).reduce((s, b) => s + b.need, 0);
    expect([top(bars), on(6), on(11)]).toEqual([13, 13, 7]);
    expect(top(bars.map((b) => (b.id === 'D' ? { ...b, start: 8 } : b.id === 'G' ? { ...b, start: 12 } : b)))).toBe(9);
  });

  it('the steps are the cheapest at every duration, and 12 days cost least', () => {
    const best = plans(JOBS.map((j) => ({ ...j, before: [...j.after] })));
    let extra = 0;
    for (const s of STEPS) expect(best.get(s.duration)).toBe((extra += s.cost));
    expect(STEPS.map((s) => [s.ids.join(''), s.cost, s.duration])).toEqual([['C', 400, 15], ['C', 400, 14], ['A', 600, 13], ['A', 600, 12], ['BF', 1800, 11]]);
    expect([0, 2, 4, 5].map(totalAfter)).toEqual([76000, 74800, 74000, 74800]);
    expect(Math.min(...[...best].map(([d, c]) => DIRECT + c + d * PER_DAY))).toBe(74000);
  });
});
