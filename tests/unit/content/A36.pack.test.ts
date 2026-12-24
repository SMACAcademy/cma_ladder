import { describe, expect, it } from 'vitest';
import { DRAFT, FEE, RESULT, SALES, TOTAL, pack } from '@/content/A/A36.pack';
import { templates } from '@/generators/A/A36';
import { packSuite } from './C01.suite';

describe('A36 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    // 1,05,000 + 55,000 and 7% of it.
    expect([SALES, FEE]).toEqual([1_60_000, 11_200]);
    // 10 × 820; 40 × 830; 1,60,000 − 11,200 − 1,500 − 150 × 830.
    expect(RESULT).toMatchObject({ transitLoss: 8200, stock: 33_200, unsold: 40, profit: 22_800 });
    expect(DRAFT).toBe(1_60_000 - 3400 - 11_200 - 60_000);
    // The debit side at invoice price: goods, freight, Anil twice, two loadings, profit.
    expect(TOTAL).toBe(2_00_000 + 4000 + 3400 + 11_200 + 2000 + 8000 + 22_800);
  });
});
