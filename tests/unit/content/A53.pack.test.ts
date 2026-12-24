import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A53.pack';
import { templates } from '@/generators/A/A53';
import { packSuite } from './C01.suite';

describe('A53 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the Salem branch holds by hand', () => {
    const { openStock, goods, salaries, rent, debtors, bank, sales, creditors, office } = P.TB;
    expect(openStock + goods + salaries + rent + debtors + bank).toBe(313_000);
    expect(sales + creditors + office).toBe(313_000);
    expect(P.agreedBalance).toBe(56_000);
    expect(office + P.MORE.depreciation).toBe(56_000);
    expect([P.gross, P.net, P.netAssets]).toEqual([85_000, 31_000, 87_000]);
    expect(56_000 + 31_000).toBe(87_000);
    // Both sides of the Branch Account, full method.
    expect(56_000 + 295_000 + 3000).toBe(354_000);
    expect(210_000 + 54_000 + 90_000).toBe(354_000);
    expect(P.reserves).toEqual({ open: 6000, close: 9000 });
    expect(P.combined).toBe(138_000);
  });
});
