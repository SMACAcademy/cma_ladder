import { describe, expect, it } from 'vitest';
import { CRANE, EARLY, FLOATS, JOBS, LATER, MOVED, PATHS, PLAN, ROPEWAY, TIMES, pack } from '@/content/N/N10.pack';
import { fewestDummies } from '@/engine/operations/projectPlan';
import { schedule } from '@/engine/operations/network';
import { templates } from '@/generators/N/N10';
import { packSuite } from './C01.suite';

describe('N10 pack', () => {
  packSuite(pack, templates, 20);

  it('the ropeway: every figure that the lesson states', () => {
    expect(fewestDummies(JOBS)).toBe(3);
    expect(PLAN.duration).toBe(33);
    expect(PATHS.map((x) => `${x.p.join('')}${x.t}`)).toEqual(expect.arrayContaining(['ACFH33', 'BDFH31']));
    expect(PATHS[0]?.t).toBe(33);
    expect(PATHS.slice(0, 3).map((x) => x.t)).toEqual([33, 31, 29]);
    expect(TIMES.map((e) => [e.earliest, e.latest])).toEqual([[0, 0], [6, 6], [8, 10], [15, 15], [15, 15], [19, 25], [25, 25], [33, 33]]);
    expect(FLOATS.find((f) => f.id === 'G')).toMatchObject({ total: 7, free: 7, independent: 1, interfering: 0 });
    expect(FLOATS.find((f) => f.id === 'E')).toMatchObject({ total: 6, free: 0, interfering: 6 });
  });

  it('the ropeway: the review, the crane, the moved work and the rented truck', () => {
    expect(LATER).toBe(39);
    expect(CRANE.map((c) => c.duration)).toEqual([38, 40]);
    expect(Math.max(...EARLY)).toBe(13);
    expect(Math.max(...MOVED)).toBe(10);
    expect(schedule(JOBS.map((j) => (j.id === 'F' ? { ...j, after: ['D'] } : j))).duration).toBe(31);
    expect(ROPEWAY.filter((a) => a.dummy)).toHaveLength(3);
  });
});
