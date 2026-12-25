import { describe, expect, it } from 'vitest';
import { CRITICAL, PATHS, PLAN, TIMES, pack } from '@/content/T/T24.pack';
import { templates } from '@/generators/T/T24';
import { packSuite } from './C01.suite';

describe('T24 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the canteen hold', () => {
    expect(PLAN.duration).toBe(3 + 6 + 4 + 7);
    expect(CRITICAL).toEqual(['A', 'C', 'E', 'G']);
    expect(PATHS.map((x) => [x.p.join('–'), x.t])).toEqual([['1–2–3–4–6–7', 18], ['1–2–3–5–7', 16], ['1–2–4–6–7', 20]]);
    expect(TIMES.map((e) => [e.earliest, e.latest])).toEqual([[0, 0], [3, 3], [7, 9], [9, 9], [12, 16], [13, 13], [20, 20]]);
    // D, as told in the steps.
    expect(PLAN.rows.find((x) => x.id === 'D')).toMatchObject({ es: 7, ef: 12, lf: 16, ls: 11 });
  });
});
