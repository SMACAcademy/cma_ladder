import { describe, expect, it } from 'vitest';
import { AREA, CRITICAL, ESTIMATES, JOBS, OTHER, pack } from '@/content/T/T26.pack';
import { templates } from '@/generators/T/T26';
import { packSuite } from './C01.suite';

describe('T26 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the radio station hold', () => {
    expect(JOBS.map((j) => [j.id, j.after.join(''), j.time])).toEqual([['A', '', 8], ['B', '', 6], ['C', 'A', 10], ['D', 'B', 9], ['E', 'CD', 7]]);
    expect(Object.values(ESTIMATES).map((e) => (e.pessimistic - e.optimistic) / 6)).toEqual([2, 1, 2, 3, 1]);
    expect([CRITICAL.mean, CRITICAL.variance, CRITICAL.sd]).toEqual([25, 9, 3]);
    expect([OTHER.mean, OTHER.variance]).toEqual([22, 11]);
    expect(AREA).toBe(0.3413);
    expect(25 + 1.65 * 3).toBeCloseTo(29.95);
  });

  it('the figures of the hand-written questions hold', () => {
    expect(Math.sqrt(1 + 4 + 4 + 16)).toBe(5);
    expect(Math.sqrt(4 + 4 + 16)).toBeCloseTo(4.9, 1);
    expect([0.3 * 100000, 22000 + 0.1 * 100000]).toEqual([30000, 32000]);
    expect(0.8 ** 3).toBeCloseTo(0.512);
  });
});
