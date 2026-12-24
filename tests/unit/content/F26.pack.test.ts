import { describe, expect, it } from 'vitest';
import { BAND, COSTS, LOT, NEED, NOW, pack } from '@/content/F/F26.pack';
import { templates } from '@/generators/F/F26';
import { packSuite } from './C01.suite';

describe('F26 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson', () => {
    expect(LOT).toBeCloseTo(120_000, 6);
    expect([NEED / NOW, Math.round(NEED / LOT)]).toEqual([12, 30]);
    expect(COSTS.map((c) => [c.selling, c.interest, c.total].map(Math.round))).toEqual([[2160, 13_500, 15_660], [5400, 5400, 10_800]]);
    expect(30_000 ** 3).toBeCloseTo((3 * 200 * 36_000_000) / (4 * 0.0002), -3);
    expect([BAND.back, BAND.upper, BAND.average].map(Math.round)).toEqual([70_000, 130_000, 80_000]);
    // The lesson check: the rate goes from 9% to 16%.
    expect(Math.round(Math.sqrt((2 * 3_600_000 * 180) / 0.16))).toBe(90_000);
  });
});
