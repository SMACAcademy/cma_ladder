import { describe, expect, it } from 'vitest';
import { ACT, ACTUAL, BUDGET, V, pack } from '@/content/C/C43.pack';
import { templates } from '@/generators/C/C43';
import { packSuite } from './C01.suite';

describe('C43 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    expect(BUDGET).toBe(1000 * (330 - 60 - 120 - 30 - 60));
    expect(V).toEqual({
      price: 9000, volume: -6000, materialPrice: 3800, usage: -3000, rate: -2800, efficiency: -4000,
      voSpend: -1000, voPace: -1000, foSpend: -1500, foPace: -2000, foCapacity: -4000,
    });
    // From the books.
    expect(ACTUAL).toBe(900 * 340 - 1900 * 28 - 2800 * 41 - ACT.vo - ACT.fo);
    expect(ACTUAL).toBe(47_500);
    // Marginal costing: contribution 120, no overhead volume variance.
    expect(120_000 - 60_000 + 9000 - 12_000 + 3800 - 3000 - 2800 - 4000 - 2000 - 1500).toBe(ACTUAL);
    // The card on all cost variances, and the purchase of cheap steel.
    expect(900 * 270 - 258_500).toBe(-15_500);
    // With standard steel: 1,800 kg at 30, and 2,700 hours at the wage and the overhead rate that were paid. Fixed overheads stay.
    const good = 900 * 340 - 1800 * 30 - 2700 * 41 - (ACT.vo - 100 * 10) - ACT.fo;
    // The purchase cost 4,200 at standard rates, and 100 more for the higher wage of the extra hours.
    expect(3800 - 100 * 30 - 100 * (40 + 10)).toBe(-4200);
    expect(ACTUAL - good).toBe(-4200 - 100);
    expect(JSON.stringify(pack)).toContain('−₹ 4,200');
  });
});
