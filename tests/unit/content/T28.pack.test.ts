import { describe, expect, it } from 'vitest';
import { BEST_GROUP, FACTORS, FAIL, GROUPS, LIFE, SINGLE, VAN_BEST, VAN_ROWS, VAN_WORTH, pack } from '@/content/T/T28.pack';
import { templates } from '@/generators/T/T28';
import { packSuite } from './C01.suite';

describe('T28 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the van of the lesson, worked by hand', () => {
    // Cost of each single year: running cost + fall in resale value.
    const years = [40 + 100, 50 + 70, 65 + 50, 85 + 35, 115 + 25, 150 + 15];
    let sum = 0;
    expect(VAN_ROWS.map((r) => Math.round(r.average))).toEqual(years.map((y, i) => Math.round((1000 * (sum += y)) / (i + 1))));
    expect([VAN_BEST.year, VAN_BEST.average, VAN_ROWS[4]!.ofYear]).toEqual([4, 123_750, 140_000]);
    expect(FACTORS).toEqual([0.909, 0.826, 0.751, 0.683, 0.621, 0.564]);
    // 400 + 36.36 + 41.3 + 48.815 + 58.055 − 145 × 0.683
    expect(VAN_WORTH[3]!.worth).toBeCloseTo(485_495, 6);
    expect(VAN_WORTH.map((r) => r.average).indexOf(Math.min(...VAN_WORTH.map((r) => r.average)))).toBe(3);
    expect(Math.round(VAN_WORTH[3]!.average)).toBe(153_201);
    expect(VAN_WORTH[4]!.average / VAN_WORTH[3]!.average).toBeLessThan(1.003);
  });

  it('the lamps of the lesson, worked by hand', () => {
    expect(LIFE).toBeCloseTo(3.2, 12);
    expect(SINGLE).toBeCloseTo(15_000, 9);
    expect(FAIL).toEqual([160, 176, 514, 917]);
    expect(GROUPS.map((g) => g.total)).toEqual([12_800 + 160 * 30, 12_800 + 336 * 30, 12_800 + 850 * 30, 12_800 + 1767 * 30]);
    expect([BEST_GROUP.every, BEST_GROUP.average]).toEqual([2, 11_440]);
  });

  it('the figures of the hand-written questions hold', () => {
    expect(Math.round(173_600 / (0.909 + 0.826))).toBe(100_058);
    expect(Math.round(236_170 / (0.909 + 0.826 + 0.751))).toBe(95_000);
    expect([(10_000 + 40 * 80) / 2, (10_000 + 130 * 80) / 3]).toEqual([6600, 6800]);
    expect([(300 / 1.5) * 12, 300 * 9 + 150 * 12]).toEqual([2400, 4500]);
  });
});
