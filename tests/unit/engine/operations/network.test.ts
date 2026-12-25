import { describe, expect, it } from 'vitest';
import { arrowFloats, criticalPaths, dailyNeed, eventPathTime, eventPaths, eventTimes, jobPaths, pathTime, schedule, toJobs, type Arrow, type Job } from '@/engine/operations/network';
import { makeRng } from '@/generators/rng';

/** A (3), B (5); C (4) after A; D (2) after A and B; E (6) after C; F (3) after D. */
const JOBS: Job[] = [
  { id: 'A', time: 3, after: [] },
  { id: 'B', time: 5, after: [] },
  { id: 'C', time: 4, after: ['A'] },
  { id: 'D', time: 2, after: ['A', 'B'] },
  { id: 'E', time: 6, after: ['C'] },
  { id: 'F', time: 3, after: ['D'] },
];

describe('activities with predecessors', () => {
  it('gives the times worked by hand', () => {
    const s = schedule(JOBS);
    expect(s.duration).toBe(13);
    expect(s.rows.map((r) => [r.id, r.es, r.ef, r.ls, r.lf, r.total, r.free])).toEqual([
      ['A', 0, 3, 0, 3, 0, 0],
      ['B', 0, 5, 3, 8, 3, 0],
      ['C', 3, 7, 3, 7, 0, 0],
      ['D', 5, 7, 8, 10, 3, 0],
      ['E', 7, 13, 7, 13, 0, 0],
      ['F', 7, 10, 10, 13, 3, 3],
    ]);
    expect(jobPaths(JOBS)).toEqual([['A', 'C', 'E'], ['A', 'D', 'F'], ['B', 'D', 'F']]);
    expect(criticalPaths(JOBS)).toEqual([['A', 'C', 'E']]);
    expect(schedule(JOBS, 15).rows.every((r, i) => r.total === s.rows[i]!.total + 2)).toBe(true);
  });

  it('refuses a loop, an unknown activity, a double name and a negative time', () => {
    expect(() => schedule([{ id: 'A', time: 1, after: ['B'] }, { id: 'B', time: 1, after: ['A'] }])).toThrow(/waits for itself/);
    expect(() => schedule([{ id: 'A', time: 1, after: ['Z'] }])).toThrow(/not in the list/);
    expect(() => schedule([{ id: 'A', time: 1, after: [] }, { id: 'A', time: 1, after: [] }])).toThrow(/same id/);
    expect(() => schedule([{ id: 'A', time: -1, after: [] }])).toThrow(RangeError);
    expect(() => pathTime(JOBS, ['Q'])).toThrow(RangeError);
  });

  it('agrees with the listing of all paths on random networks, and a float is just the delay that does no harm', () => {
    const rng = makeRng('networks');
    for (let k = 0; k < 200; k += 1) {
      const jobs: Job[] = Array.from({ length: rng.int(4, 9) }, (_, i) => ({ id: String(i), time: rng.int(1, 9), after: Array.from({ length: i }, (_, p) => String(p)).filter(() => rng.bool(0.35)) }));
      const s = schedule(jobs);
      const paths = jobPaths(jobs);
      expect(s.duration).toBe(Math.max(...paths.map((p) => pathTime(jobs, p))));
      for (const r of s.rows) {
        expect(r.total).toBe(s.duration - Math.max(...paths.filter((p) => p.includes(r.id)).map((p) => pathTime(jobs, p))));
        const later = (d: number) => schedule(jobs.map((j) => (j.id === r.id ? { ...j, time: j.time + d } : j)));
        expect(later(r.total).duration).toBe(s.duration);
        expect(later(r.total + 1).duration).toBe(s.duration + 1);
        const starts = (x: typeof s) => x.rows.map((y) => y.es).join();
        expect(starts(later(r.free))).toBe(starts(s));
        if (jobs.some((j) => j.after.includes(r.id))) expect(starts(later(r.free + 1))).not.toBe(starts(s));
      }
    }
  });
});

describe('arrows between events', () => {
  const ARROWS: Arrow[] = [
    { id: 'A', from: 1, to: 2, time: 3 },
    { id: 'B', from: 1, to: 3, time: 5 },
    { id: 'Dummy', from: 2, to: 3, time: 0, dummy: true },
    { id: 'C', from: 2, to: 4, time: 4 },
    { id: 'D', from: 3, to: 5, time: 2 },
    { id: 'E', from: 4, to: 6, time: 6 },
    { id: 'F', from: 5, to: 6, time: 3 },
  ];

  it('gives the event times and floats worked by hand', () => {
    expect(eventTimes(ARROWS).map((e) => [e.event, e.earliest, e.latest, e.slack])).toEqual([[1, 0, 0, 0], [2, 3, 3, 0], [3, 5, 8, 3], [4, 7, 7, 0], [5, 7, 10, 3], [6, 13, 13, 0]]);
    expect(arrowFloats(ARROWS)).toEqual([
      { id: 'A', total: 0, free: 0, independent: 0 },
      { id: 'B', total: 3, free: 0, independent: 0 },
      { id: 'Dummy', total: 5, free: 2, independent: 2 },
      { id: 'C', total: 0, free: 0, independent: 0 },
      { id: 'D', total: 3, free: 0, independent: 0 },
      { id: 'E', total: 0, free: 0, independent: 0 },
      { id: 'F', total: 3, free: 3, independent: 0 },
    ]);
    expect(eventPaths(ARROWS)).toEqual([[1, 2, 3, 5, 6], [1, 2, 4, 6], [1, 3, 5, 6]]);
    expect(eventPathTime(ARROWS, [1, 2, 3, 5, 6])).toBe(8);
    expect(toJobs(ARROWS)).toEqual(JOBS);
    expect(() => eventTimes([{ id: 'X', from: 3, to: 2, time: 1 }])).toThrow(RangeError);
    expect(() => eventPathTime(ARROWS, [1, 6])).toThrow(RangeError);
  });
});

describe('need of a resource day by day', () => {
  const NEEDS = JOBS.map((j, i) => ({ ...j, need: [2, 3, 4, 5, 1, 2][i] as number }));
  const early = Object.fromEntries(schedule(JOBS).rows.map((r) => [r.id, r.es]));
  it('adds up the activities under way', () => {
    expect(dailyNeed(NEEDS, early)).toEqual([5, 5, 5, 7, 7, 9, 9, 3, 3, 3, 1, 1, 1]);
  });
});
