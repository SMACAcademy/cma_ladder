import { describe, expect, it } from 'vitest';
import { RESULT, YEAR, pack } from '@/content/F/F13.pack';
import { templates } from '@/generators/F/F13';
import { packSuite } from './C01.suite';

describe('F13 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the example balances in both years and adds up to the figures printed', () => {
    for (const b of [YEAR.opening, YEAR.closing]) expect(b.capital + b.surplus + b.tax + b.creditors).toBe(b.plant + b.stock + b.debtors + b.bank);
    expect(RESULT).toEqual({ charge: 43_000, ffo: 172_000, bought: 170_000, sources: 298_000, uses: 233_000, rise: 65_000 });
  });
});
