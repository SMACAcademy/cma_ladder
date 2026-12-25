import { describe, expect, it } from 'vitest';
import { COSTS, FACTORS, OLD_YEAR, SUMS, YEARLY, pack } from '@/content/K/K18.pack';
import { templates } from '@/generators/K/K18';
import { packSuite } from './C01.suite';

describe('K18 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the ice machines agree with a hand working', () => {
    expect(FACTORS).toEqual([0.909, 0.826, 0.751, 0.683, 0.621, 0.564, 0.513, 0.467]);
    expect(SUMS[0]).toBeCloseTo(3.169, 9);
    expect(SUMS[1]).toBeCloseTo(5.334, 9);
    expect(COSTS[0]).toBeCloseTo(8_00_000 + 9_50_700 - 54_640, 4);
    expect(COSTS[1]).toBeCloseTo(14_00_000 + 11_73_480 + 1_02_450 - 46_700, 4);
    expect(YEARLY).toEqual([5_35_204, 4_92_919]);
    expect(OLD_YEAR).toBe(4_82_000);
  });

  it('hand-written figures hold', () => {
    expect(40_000 * (3.79 - 1.735)).toBeCloseTo(82_200, 6);
    expect(2_000 * 5.334).toBeCloseTo(10_668, 6);
    const hours = 0.4 * 1000 + 0.6 * 2200;
    expect(48_000 + 65 * hours - 90_000 - 37 * hours).toBeCloseTo(6_160, 6);
    expect((90_000 - 48_000) / (65 - 37)).toBe(1500);
    expect(28 * 1600 - 42_000).toBe(2_800);
    expect(2_00_000 * (0.3 * 1.735 + 0.7 * 3.169) - 5_00_000).toBeCloseTo(47_760, 6);
    expect(2_00_000 * ((1.735 + 3.169) / 2) - 5_00_000).toBeCloseTo(-9_600, 6);
    expect(5_00_000 - 2_00_000 * 1.735).toBeCloseTo(1_53_000, 6);
    expect((2_40_000 + 1_20_000) / 1_800).toBe(200);
    expect(50_000 * 3.79).toBeCloseTo(1_89_500, 6);
  });
});
