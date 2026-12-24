import { describe, expect, it } from 'vitest';
import { BEST, COMPARED, FRAMES, LISTED, PLAN, SHIRTS, THREE, pack } from '@/content/T/T16.pack';
import { leastElapsed } from '@/engine/operations/sequencing';
import { templates } from '@/generators/T/T16';
import { packSuite } from './C01.suite';

describe('T16 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect(BEST).toEqual(['D', 'B', 'E', 'C', 'A']);
    expect(PLAN.rows.map((r) => [...r.in, ...r.out])).toEqual([[0, 2, 2, 6], [2, 6, 6, 13], [6, 15, 15, 25], [15, 25, 23, 30], [23, 30, 29, 33]]);
    expect([PLAN.elapsed, LISTED.elapsed, ...PLAN.idle]).toEqual([33, 39, 4, 4]);
    expect(leastElapsed(FRAMES).elapsed).toBe(33);
    expect([THREE.elapsed, leastElapsed(SHIRTS).elapsed]).toEqual([41, 41]);
    expect(COMPARED.map((x) => [x.run.flow / 4, x.run.late, x.run.elapsed])).toEqual([[10.75, 11, 16], [8.25, 12, 16], [11.5, 6, 16]]);
  });
});
