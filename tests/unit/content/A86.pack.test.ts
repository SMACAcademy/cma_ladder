import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A86.pack';
import { templates } from '@/generators/A/A86';
import { packSuite } from './C01.suite';

describe('A86 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the example holds by hand', () => {
    expect(P.credit.map((y) => Math.round(y.closing))).toEqual([100_000, 220_000, 363_000]);
    const y = P.year;
    expect([y.interestCost, y.interestIncome, y.netInterest, y.profitOrLoss].map(Math.round)).toEqual([420_000, 315_000, 105_000, 805_000]);
    // 69,00,000 − 67,20,000; 51,00,000 − 50,15,000.
    expect([y.actuarialLoss, y.excessReturn, y.oci, y.actualReturn].map(Math.round)).toEqual([180_000, 85_000, 95_000, 400_000]);
    expect(1_500_000 + 805_000 + 95_000 - 600_000).toBe(y.closingLiability);
    expect([P.expectedReturn, Math.round(P.oldCharge)]).toEqual([360_000, 900_000]);
  });

  it('the questions of the pack hold by hand', () => {
    expect(Math.round((2 * 145_200) / 1.1)).toBe(264_000);
    expect(Math.round((2 * 145_200) / 1.21)).toBe(240_000);
    expect(Math.round((3 * 145_200) / 1.1)).toBe(396_000);
    expect(500_000 + 240_000 - 160_000).toBe(580_000);
    expect(500_000 + 240_000 - 200_000 + 90_000).toBe(630_000);
  });
});
