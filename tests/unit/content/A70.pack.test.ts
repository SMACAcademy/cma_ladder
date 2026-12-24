import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A70.pack';
import { templates } from '@/generators/A/A70';
import { packSuite } from './C01.suite';

describe('A70 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the six kinds of issue hold by hand, and every entry balances', () => {
    expect(P.SIX.map((x) => [x.cash, x.loss, x.premium, x.onRedemption])).toEqual([
      [1_000_000, 0, 0, 0], [950_000, 50_000, 0, 0], [1_100_000, 0, 100_000, 0],
      [1_000_000, 40_000, 0, 40_000], [950_000, 90_000, 0, 40_000], [1_100_000, 40_000, 100_000, 40_000],
    ]);
    for (const x of P.SIX) expect(x.cash + x.loss).toBe(1_000_000 + x.premium + x.onRedemption);
  });

  it('interest and discount hold by hand', () => {
    expect([P.HALF, P.TAXED.tax, P.TAXED.net]).toEqual([60_000, 6000, 54_000]);
    expect(P.DURING).toEqual([1_200_000, 1_200_000, 800_000, 400_000]);
    expect(P.OFF).toEqual([24_000, 24_000, 16_000, 8000]);
  });

  it('says where the loss written off is shown', () => {
    expect(JSON.stringify(P.pack.lesson)).toContain('the yearly part goes under **Finance Costs**');
  });
});
