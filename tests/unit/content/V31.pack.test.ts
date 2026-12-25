import { describe, expect, it } from 'vitest';
import { DRIFT, ENDS, NEED, pack, PART, SATELLITES, SELL, YEAR } from '@/content/V/V31.pack';
import { templates } from '@/generators/V/V31';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V31 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the trust and the three plans agree with a hand working', () => {
    expect([NEED, PART, SELL]).toEqual([9.5, 0.5, 6]);
    expect(YEAR).toEqual([65, 53]);
    expect(DRIFT).toBeCloseTo(0.551, 3);
    expect(ENDS).toEqual([[100, 101.2, 97], [130, 128.8, 133], [76, 74.8, 79]]);
    expect([52.8 * 1.25 + 35.2, 36 * 1.25 + 52]).toEqual([101.2, 97]);
    expect(SATELLITES).toBeCloseTo((0.8 * 0.2 + 0.2 * 1.5) / 0.2, 9);
  });

  it('cards and hand-written figures hold', () => {
    expect(66 / 0.6 - 100).toBeCloseTo(10, 9);
    expect([80 + 20 * 0.6 * 1.4, 80 * 0.9 * 1.1 + 20, 92 * 1.08].map((x) => Math.round(x * 100) / 100)).toEqual([96.8, 99.2, 99.36]);
    expect(1_50_000 - 0.002 * 80_00_000 - 0.02 * 20_00_000).toBe(94_000);
    expect(1_50_000 - 0.011 * 1_00_00_000).toBeCloseTo(40_000, 6);
    expect(18 * 1.07 ** 3).toBeCloseTo(22.05, 2);
    // Scenes: a shift of 15 points, a constant proportion plan in a turn, and an index fund on nearly the index.
    expect(0.15 * (14 - 7)).toBeCloseTo(1.05, 9);
    expect(1.8 / 0.1).toBeCloseTo(18, 9);
    expect(0.88 * 1.14).toBeGreaterThan(1);
  });

  it('states no usual cost of funds, as the limits belong to the topic on their rules', () => {
    const row = pack.lesson.flatMap((b) => (b.type === 'table' ? b.table.rows : [])).find((r) => r[0] === 'Yearly cost')!;
    expect(row.join(' ')).not.toMatch(/\d/);
  });

  it('nothing in the drawing touches', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
