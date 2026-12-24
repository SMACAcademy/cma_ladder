import { describe, expect, it } from 'vitest';
import { SHOP, WORKS, flexed, pack } from '@/content/C/C49.pack';
import { templates } from '@/generators/C/C49';
import { packSuite } from './C01.suite';

describe('C49 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the foreman’s report holds', () => {
    expect(flexed).toEqual([550_000, 220_000, 55_000, 30_000]);
    expect(SHOP).toEqual({ budget: 780_000, flexed: 855_000, actual: 852_000 });
    // 12,000 F, 11,000 A, 2,000 A, 4,000 F.
    expect(12_000 - 11_000 - 2000 + 4000).toBe(SHOP.flexed - SHOP.actual);
  });
  it('the works manager’s report and the branch hold', () => {
    expect(WORKS).toEqual({ flexed: 1_525_000, actual: 1_542_000 });
    expect(3000 - 18_000 + 2000 - 4000).toBe(WORKS.flexed - WORKS.actual);
    expect([1_000_000 - 600_000 - 120_000, 280_000 - 100_000, 180_000 - 200_000]).toEqual([280_000, 180_000, -20_000]);
  });
});
