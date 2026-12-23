import { describe, expect, it } from 'vitest';
import { A, LEDGER, PROFIT, TRIAL, pack } from '@/content/C/C15.pack';
import { templates } from '@/generators/C/C15';
import { packSuite } from './C01.suite';

describe('C15 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the ledger of the worked example agrees with a hand working', () => {
    // Sales 2,80,000 + over-absorbed 2,000 − cost of sales 2,30,000 − selling 15,000.
    expect(PROFIT).toBe(37_000);
    expect(TRIAL.rows).toEqual([
      { name: A.stores, debit: 45_000, credit: 0 },
      { name: A.wip, debit: 28_000, credit: 0 },
      { name: A.finished, debit: 32_000, credit: 0 },
      { name: A.gla, debit: 0, credit: 1_05_000 },
    ]);
    expect(TRIAL.debit).toBe(TRIAL.credit);
    for (const closed of [A.wages, A.overhead, A.selling, A.sales, A.profit]) expect(LEDGER.get(closed)?.balance).toBe(0);
  });
});
