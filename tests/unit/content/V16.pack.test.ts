import { describe, expect, it } from 'vitest';
import { A, B, C, FLOWS, LEFT, large, pack, small } from '@/content/V/V16.pack';
import { templates } from '@/generators/V/V16';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V16 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the pool of car loans agrees with a hand working', () => {
    expect(A + B + C).toBe(200);
    expect(LEFT).toBeCloseTo(7.8, 9);
    expect(small).toEqual([10, 0, 0, 0, 0]);
    expect(large).toEqual([14, 4, 16, 10, 0]);
    expect(40 / 150).toBeCloseTo(0.267, 3);
    expect(FLOWS.reduce((s, y) => s + y.planned + y.prepaid, 0)).toBeCloseTo(100, 9);
  });

  it('checks, cards and hand-written figures hold', () => {
    expect(62 - 14 - 4 - 16 - 24).toBe(4);
    expect(62 - 16 - 24).toBe(22);
    expect((62 * 160) / 200).toBeCloseTo(49.6, 9);
    expect(20 / 60).toBeCloseTo(0.333, 3);
    expect(110 - 110 * 0.25 * 0.4).toBeCloseTo(99, 9);
    expect(500 * 0.09 - 25).toBeCloseTo(20, 9);
    expect(0.45 / 0.002).toBeCloseTo(225, 9);
    expect((108 / 102 - 1) * 100).toBeCloseTo(5.88, 2);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
