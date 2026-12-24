import { describe, expect, it } from 'vitest';
import { CAPITALS, MOVED, PAID, PROFIT, TOTAL, pack } from '@/content/A/A48.pack';
import { templates } from '@/generators/A/A48';
import { packSuite } from './C01.suite';

describe('A48 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    expect(PAID).toEqual([2_00_000, 1_15_000]);
    expect(PROFIT).toEqual([40_000, 15_000]);
    // 90 + 6 + 24, 60 + 4 + 16, 50 + 7.5 twice; then less 20, 10, 10, 10.
    expect(MOVED).toEqual([1_20_000, 80_000, 57_500, 57_500]);
    expect(CAPITALS).toEqual([1_00_000, 70_000, 47_500, 47_500]);
    expect(TOTAL).toBe(1_70_000 + 80_000 + 57_000 + 30_000);
    expect(TOTAL - 72_000).toBe(CAPITALS.reduce((a, b) => a + b, 0));
  });
});
