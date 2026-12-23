import { describe, expect, it } from 'vitest';
import { OPENING, balanceOf, postLedger, trialBalance } from '@/engine/costing/costLedger';

describe('cost ledger', () => {
  const ledger = postLedger({ Stores: 5000, Control: -5000, Empty: 0 }, [
    { dr: 'Stores', cr: 'Control', amount: 12_000 },
    { dr: 'WIP', cr: 'Stores', amount: 9000 },
    { dr: 'WIP', cr: 'Control', amount: 4000 },
    { dr: 'Finished', cr: 'WIP', amount: 13_000 },
  ]);

  it('posts both sides of every entry and names the other account', () => {
    expect(ledger.get('Stores')).toEqual({
      name: 'Stores',
      debit: [{ from: OPENING, amount: 5000 }, { from: 'Control', amount: 12_000 }],
      credit: [{ from: 'WIP', amount: 9000 }],
      balance: 8000,
    });
    expect(balanceOf(ledger, 'Control')).toBe(-21_000);
    expect(balanceOf(ledger, 'Nobody')).toBe(0);
  });

  it('gives a trial balance that agrees and leaves out closed accounts', () => {
    const t = trialBalance(ledger);
    expect(t.rows).toEqual([
      { name: 'Stores', debit: 8000, credit: 0 },
      { name: 'Control', debit: 0, credit: 21_000 },
      { name: 'Finished', debit: 13_000, credit: 0 },
    ]);
    expect([t.debit, t.credit]).toEqual([21_000, 21_000]);
  });

  it('shows openings that do not agree', () => {
    const t = trialBalance(postLedger({ Stores: 100 }, []));
    expect([t.debit, t.credit]).toEqual([100, 0]);
  });
});
