import { describe, expect, it } from 'vitest';
import { ADDED, FAULTS, SHARES, TOTAL, pack } from '@/content/K/K05.pack';
import { templates } from '@/generators/K/K05';
import { packSuite } from './C01.suite';

describe('K05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the raincoats of the lesson add up', () => {
    expect(TOTAL).toBe(5_00_000);
    [48, 24, 14.4, 7.2, 6.4].forEach((s, i) => expect(SHARES[i]!).toBeCloseTo(s, 9));
    expect(ADDED[1]!).toBeCloseTo(72, 9);
    expect((100 * 1200) / FAULTS.reduce((a, f) => a + f.cases, 0)).toBeCloseTo(42.1, 1);
    expect(0.5 * 2_40_000 - 1_50_000).toBe(-30_000);
    expect(0.75 * 1_20_000 - 40_000).toBe(50_000);
  });

  it('hand-written figures hold', () => {
    expect(11_200 * 280 - 80_000 - 30_00_000).toBe(56_000);
    expect(1_200 * 280 - 80_000).toBe(2_56_000);
    expect((10_000 * 20 + 80_000) / 280).toBe(1_000);
    expect([0.6 * 5_00_000 - 2_40_000, 2_90_000 - 2_80_000, 0.8 * 2_00_000 - 60_000]).toEqual([60_000, 10_000, 1_00_000]);
    const x = 10_00_000 - 900 * 800;
    expect([x, 4_00_000 - 60 * 800, 10_00_000 - 80_000 - 52 * 800]).toEqual([2_80_000, 3_52_000, 8_78_400]);
    expect(8_78_400 - x).toBe(5_98_400);
  });
});
