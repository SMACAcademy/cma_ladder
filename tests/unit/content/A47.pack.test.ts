import { describe, expect, it } from 'vitest';
import { BY_PROFIT, FIRST, LAYERS, PAID, pack } from '@/content/A/A47.pack';
import { templates } from '@/generators/A/A47';
import { packSuite } from './C01.suite';

describe('A47 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    expect(LAYERS).toEqual([[40_000, 0, 0], [30_000, 30_000, 0], [50_000, 50_000, 25_000]]);
    // April to Asha alone; May 22,500 each; June 15,000 to the two, and 50,000 to all.
    expect(PAID).toEqual([[40_000, 0, 0], [22_500, 22_500, 0], [27_500, 27_500, 10_000]]);
    expect(FIRST.loss).toBe(1_85_000);
    expect(FIRST.after).toEqual([46_000, 6000, -12_000]);
    expect(FIRST.payments).toEqual([38_800, 1200, 0]);
    expect(BY_PROFIT.payments).toEqual([40_000, 0, 0]);
  });
});
