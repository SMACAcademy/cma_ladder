import { describe, expect, it } from 'vitest';
import { BAD_REPORT, CASES, DEVIATION, GOOD_REPORT, MEAN, SAFE, pack } from '@/content/K/K19.pack';
import { templates } from '@/generators/K/K19';
import { normalArea } from '@/engine/stats/distribution';
import { packSuite } from './C01.suite';

describe('K19 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the giant kite and the season agree with a hand working', () => {
    expect(CASES.map((c) => c.x)).toEqual([-1_00_000, 1_00_000, 3_00_000, -2_00_000, -50_000, 1_00_000]);
    expect(CASES.map((c) => Math.round(c.p * 100))).toEqual([18, 30, 12, 12, 20, 8]);
    // Independent doubts: average demand × average contribution.
    expect(MEAN).toBe(2900 * 180 - 5_00_000);
    expect(SAFE).toBe(50);
    expect(DEVIATION).toBeCloseTo(Math.sqrt(21_216) * 1000, 3);
    expect(GOOD_REPORT.after[0]).toBeCloseTo(30 / 42, 9);
    expect(BAD_REPORT.after[0]).toBeCloseTo(10 / 58, 9);
  });

  it('hand-written figures hold', () => {
    expect(0.3 * 0.6 + 0.7 * 0.1).toBeCloseTo(0.25, 9);
    expect(1 - 0.75 * 0.3).toBeCloseTo(0.775, 9);
    expect(0.25 * 0.8 + 0.75 * 0.7).toBeCloseTo(0.725, 9);
    expect(16 / 114).toBeCloseTo(0.14, 3);
    expect(80 / 90).toBeCloseTo(0.889, 3);
    expect(0.5 + normalArea(1.5)).toBeCloseTo(0.9332, 4);
    expect(0.5 + normalArea(1.7)).toBeCloseTo(0.9554, 4);
    expect(1 - 0.6 * 0.7 * 0.5).toBeCloseTo(0.79, 9);
    expect(10 * 0.3 ** 2 * 0.7 ** 3).toBeCloseTo(0.3087, 4);
    expect(10 * 0.05 ** 2 * 0.95 ** 3).toBeCloseTo(0.0214, 4);
  });
});
