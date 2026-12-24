import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A54.pack';
import { templates } from '@/generators/A/A54';
import { packSuite } from './C01.suite';

describe('A54 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('Timber and Furniture hold by hand', () => {
    expect(P.gross).toEqual([100_000, 120_000]);
    expect(P.shares).toEqual([[16_000, 28_000, 6000], [32_000, 31_000, 18_000]]);
    expect(P.net).toEqual([50_000, 39_000]);
    expect(P.margin).toBe(25);
    expect(P.reserves).toEqual({ open: 4000, close: 7500 });
    expect(P.business).toBe(49_500);
    expect(P.commission).toBe(4650);
    // The whole business at cost: sales, less stock used, purchases and wages, less all expenses.
    expect(590_000 - (70_000 - 4000) - 320_000 - 70_000 + (90_000 - 7500) - 131_000 - 36_000).toBe(49_500);
    // Both sides of the Trading Account in the lesson.
    expect(280_000 + 120_000 + 40_000).toBe(440_000);
    expect(310_000 + 50_000).toBe(360_000);
  });

  it('the questions of the pack hold by hand', () => {
    expect(49_500 + 7500 - 4000).toBe(53_000);
    // Timber's profit on its transfers of 1,20,000 at 25%, taken as lost.
    expect(49_500 - 30_000).toBe(19_500);
    expect(900 * 50 + 480 * 100).toBe(93_000);
    expect((100_000 - 75_000) / 100_000).toBe(0.25);
    expect((90_000 - 14_000) * 0.05).toBe(3800);
  });
});
