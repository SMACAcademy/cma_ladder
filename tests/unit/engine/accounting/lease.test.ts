import { describe, expect, it } from 'vitest';
import { annuity, factor, presentValue, rightOfUse, saleAndLeaseback, schedule, writeOffYears } from '@/engine/accounting/lease';

describe('present values', () => {
  it('uses factors of three places', () => {
    expect([1, 2, 3].map((y) => factor(10, y))).toEqual([0.909, 0.826, 0.751]);
    expect(annuity(10, 3)).toBe(2.486);
    // 1,00,000 × 2.486 + 40,000 × 0.751.
    expect(presentValue(1_00_000, 3, 40_000, 10)).toBe(2_78_640);
  });
});

describe('the split of rents', () => {
  it('ends with nothing owed', () => {
    const s = schedule(2_48_600, [1_00_000, 1_00_000, 1_00_000], 10);
    // 24,860; then 1,73,460 leaves 17,346; then 90,806.
    expect(s.map((y) => y.finance)).toEqual([24_860, 17_346, 9194]);
    expect(s.at(-1)?.closing).toBe(0);
    expect(s.reduce((x, y) => x + y.principal, 0)).toBe(2_48_600);
  });

  it('writes the asset off over the shorter time unless ownership is certain', () => {
    expect([writeOffYears(4, 6, false), writeOffYears(4, 6, true), writeOffYears(5, 4, false)]).toEqual([4, 6, 4]);
  });
});

describe('sale and leaseback under an operating lease', () => {
  it('follows price, fair value and carrying amount', () => {
    // Carrying amount 60 in every case.
    expect(saleAndLeaseback(60, 75, 75)).toEqual({ now: 15, deferred: 0 });
    expect(saleAndLeaseback(60, 75, 70)).toEqual({ now: 10, deferred: 0 });
    expect(saleAndLeaseback(60, 75, 82)).toEqual({ now: 15, deferred: 7 });
    expect(saleAndLeaseback(60, 75, 54)).toEqual({ now: -6, deferred: 0 });
    expect(saleAndLeaseback(60, 75, 54, true)).toEqual({ now: 0, deferred: -6 });
    expect(saleAndLeaseback(60, 52, 57)).toEqual({ now: -8, deferred: 5 });
    expect(saleAndLeaseback(60, 52, 52)).toEqual({ now: -8, deferred: 0 });
    expect(saleAndLeaseback(60, 52, 49, true)).toEqual({ now: -8, deferred: -3 });
  });
});

describe('Ind AS 116', () => {
  it('builds the right-of-use asset from the liability', () => {
    expect(rightOfUse({ liability: 5_00_000, paidBefore: 40_000, incentive: 10_000, directCosts: 6000, restoration: 14_000 })).toBe(5_50_000);
  });
});
