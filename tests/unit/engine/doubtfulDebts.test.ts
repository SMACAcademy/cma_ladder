import { describe, expect, it } from 'vitest';
import { debtorsAtYearEnd } from '@/engine/accounting/doubtfulDebts';

describe('debtorsAtYearEnd', () => {
  it('works out both provisions, the net debtors and the charge, by hand', () => {
    // 84,000 − 4,000 = 80,000; 5% = 4,000; 2% of 76,000 = 1,520; charge 3,000 + 4,000 + 4,000 − 2,500
    expect(debtorsAtYearEnd({ debtors: 84000, furtherBad: 4000, ratePct: 5, opening: 2500, badInBooks: 3000, discountPct: 2 })).toEqual({
      remaining: 80000, provision: 4000, discountProvision: 1520, net: 74480, change: 1500, charge: 8500,
    });
  });

  it('gives a negative change when the provision falls', () => {
    expect(debtorsAtYearEnd({ debtors: 50000, ratePct: 4, opening: 3000 })).toMatchObject({ provision: 2000, change: -1000, charge: -1000 });
  });

  it('refuses bad debts above the debtors', () => {
    expect(() => debtorsAtYearEnd({ debtors: 100, furtherBad: 200, ratePct: 5 })).toThrow(RangeError);
  });
});
