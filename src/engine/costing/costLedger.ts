/**
 * A small double-entry ledger for cost books and integrated accounts: entries are posted to accounts,
 * each account is balanced, and the balances make a trial balance.
 */

/** One entry: `dr` is debited and `cr` credited with the amount. */
export interface Posting {
  dr: string;
  cr: string;
  amount: number;
}

export interface Side {
  /** The other account of the entry, or 'Balance b/d'. */
  from: string;
  amount: number;
}

export interface LedgerAccount {
  name: string;
  debit: Side[];
  credit: Side[];
  /** Debits less credits: above zero for a debit balance, below zero for a credit balance. */
  balance: number;
}

export const OPENING = 'Balance b/d';

/** Post opening balances (debit above zero, credit below) and entries. Accounts come in the order in which they are first named. */
export function postLedger(openings: Readonly<Record<string, number>>, postings: readonly Posting[]): Map<string, LedgerAccount> {
  const ledger = new Map<string, LedgerAccount>();
  const open = (name: string): LedgerAccount => {
    const found = ledger.get(name) ?? { name, debit: [], credit: [], balance: 0 };
    ledger.set(name, found);
    return found;
  };
  const put = (name: string, side: 'debit' | 'credit', from: string, amount: number) => {
    const a = open(name);
    a[side].push({ from, amount });
    a.balance += side === 'debit' ? amount : -amount;
  };
  for (const [name, amount] of Object.entries(openings)) {
    if (amount === 0) open(name);
    else put(name, amount > 0 ? 'debit' : 'credit', OPENING, Math.abs(amount));
  }
  for (const p of postings) {
    put(p.dr, 'debit', p.cr, p.amount);
    put(p.cr, 'credit', p.dr, p.amount);
  }
  return ledger;
}

export const balanceOf = (ledger: ReadonlyMap<string, LedgerAccount>, name: string): number => ledger.get(name)?.balance ?? 0;

export interface TrialBalance {
  rows: { name: string; debit: number; credit: number }[];
  debit: number;
  credit: number;
}

/** The accounts that still have a balance. Both totals agree when the opening balances did. */
export function trialBalance(ledger: ReadonlyMap<string, LedgerAccount>): TrialBalance {
  const rows = [...ledger.values()].filter((a) => a.balance !== 0).map((a) => ({ name: a.name, debit: Math.max(a.balance, 0), credit: Math.max(-a.balance, 0) }));
  return { rows, debit: rows.reduce((s, r) => s + r.debit, 0), credit: rows.reduce((s, r) => s + r.credit, 0) };
}
