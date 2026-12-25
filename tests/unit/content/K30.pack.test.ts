import { describe, expect, it } from 'vitest';
import { APRIL, MIX_CONTRIBUTION, MIX_PROFIT, pack } from '@/content/K/K30.pack';
import { templates } from '@/generators/K/K30';
import { packSuite } from './C01.suite';

describe('K30 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked month agrees with the accounts of both systems', () => {
    expect(APRIL.marginal.profit).toBe(4800 * (410 - 240) - 512_000);
    // Stock of 600 sets keeps 100 of fixed overheads each.
    expect(APRIL.absorption.profit).toBe(4800 * (410 - 240) - (512_000 - 600 * 100));
    expect([APRIL.budget, APRIL.absorption.salesVolume, APRIL.marginal.salesVolume, APRIL.salesPrice, APRIL.expenditure, APRIL.absorption.fixedVolume]).toEqual([300_000, -12_000, -32_000, 48_000, -12_000, 40_000]);
    expect([MIX_PROFIT, MIX_CONTRIBUTION]).toEqual([-2000, 3000]);
  });

  it('the figures of cards and questions are right', () => {
    expect((600 * 90 + 400 * 60) / 1000).toBe(78);
    expect((1000 * 10) / (60 - 10)).toBe(200);
    expect([(500 - 350 - 170) * 100, (500 - 350) * 100]).toEqual([-2000, 15_000]);
    expect([(0.2 * 62_500 - 10_000) * 200, (11_000 - 0.2 * 62_500) * 200, 11_000 / 62_500]).toEqual([500_000, -300_000, 0.176]);
    expect([1200 * 15 - 9200 * 5, 1200 * 50 - 9200 * 5, 1200 * 50 - 8000 * 5, 1200 * 35]).toEqual([-28_000, 14_000, 20_000, 42_000]);
    const text = JSON.stringify(pack);
    for (const s of ['3,64,000', '3,04,000', '₹ 2,000 adverse', '₹ 3,000 favourable', '₹ 60,000 more']) expect(text).toContain(s);
  });
});
