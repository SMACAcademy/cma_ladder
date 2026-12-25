import { describe, expect, it } from 'vitest';
import { FACTORS, LIFE, PROFITS, TODAY, TOTALS, pack } from '@/content/K/K17.pack';
import { templates } from '@/generators/K/K17';
import { packSuite } from './C01.suite';

describe('K17 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the talking map agrees with a hand working', () => {
    expect(PROFITS).toEqual([5 * 8 - 50, 20 * 7 - 45, 30 * 5 - 60, 10 * 3 - 12]);
    expect(PROFITS).toEqual([-10, 95, 90, 18]);
    expect(LIFE.sales).toBe(100 + 360 + 450 + 130);
    expect(LIFE.profit).toBe(193 - 90 - 14);
    expect(TOTALS).toEqual([-90, -100, -5, 85, 103, 89]);
    FACTORS.forEach((f, i) => expect(f).toBeCloseTo(1.1 ** -(i + 1), 3));
    expect(TODAY).toBeCloseTo(-90 - 9.09 + 78.47 + 67.59 + 12.294 - 8.694, 6);
  });

  it('hand-written figures hold', () => {
    expect(10_000 * 150 - 6_00_000 - 1_00_000).toBe(8_00_000);
    expect(28_000 * 300 - 14_000 * 500).toBe(14_00_000);
    expect(30_000 * 0.06 * 700 - 5_00_000 - 30_000 * 12).toBeCloseTo(4_00_000, 6);
    expect(30_000 * 0.09 * 700 - 5_00_000 - 30_000 * 12).toBeCloseTo(10_30_000, 6);
    expect(Math.round((50_00_000 * 0.322) / 0.893)).toBe(18_02_912);
    expect(1.12 ** -10).toBeCloseTo(0.322, 3);
  });
});
