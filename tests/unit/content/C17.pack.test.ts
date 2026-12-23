import { describe, expect, it } from 'vitest';
import { A, ASSETS, LEDGER, PROFIT, TRIAL, pack } from '@/content/C/C17.pack';
import { templates } from '@/generators/C/C17';
import { packSuite } from './C01.suite';

describe('C17 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the ledger of the worked example agrees with a hand working', () => {
    // Sales 1,90,000 − goods 1,48,000 − selling 12,000 − under-absorbed 2,000 − bank charges 1,000.
    expect(PROFIT).toBe(27_000);
    expect(TRIAL.rows.map((r) => [r.name, r.debit - r.credit])).toEqual([
      [A.machines, 2_00_000],
      [A.stores, 35_000],
      [A.wip, 19_000],
      [A.finished, 34_000],
      [A.debtors, 60_000],
      [A.bank, 48_000],
      [A.provision, -34_000],
      [A.creditors, -40_000],
      [A.capital, -2_95_000],
      [A.profit, -27_000],
    ]);
    expect([TRIAL.debit, TRIAL.credit]).toEqual([3_96_000, 3_96_000]);
    expect(ASSETS).toBe(2_95_000 + 27_000 + 40_000);
    for (const closed of [A.wages, A.overhead, A.selling, A.cost, A.sales]) expect(LEDGER.get(closed)?.balance).toBe(0);
  });
});
