/** Tables of a cost ledger for the written questions of C15 and C17: accounts, journal entries and a trial balance. */
import type { Table } from '@/content/types';
import { OPENING, trialBalance, type LedgerAccount, type Posting } from '@/engine/costing/costLedger';
import { account, num, type Entry } from './kit';

type Ledger = ReadonlyMap<string, LedgerAccount>;

/** A ledger account in T form, closed with its balance c/d. */
export function ledgerAccount(ledger: Ledger, name: string): Table {
  const a = ledger.get(name);
  if (!a) throw new Error(`no account ${name}`);
  const line = (word: string) => (s: { from: string; amount: number }): Entry => [s.from === OPENING ? `${word} ${OPENING}` : `${word} ${s.from} A/c`, s.amount];
  const debit = a.debit.map(line('To'));
  const credit = a.credit.map(line('By'));
  if (a.balance > 0) credit.push(['By Balance c/d', a.balance]);
  if (a.balance < 0) debit.push(['To Balance c/d', -a.balance]);
  return account(`${name} Account`, ['₹'], debit, credit);
}

/** The trial balance of a ledger, with accounts that are closed left out. */
export function trialTable(ledger: Ledger, caption: string): Table {
  const t = trialBalance(ledger);
  return {
    caption,
    head: ['Account', 'Debit ₹', 'Credit ₹'],
    rows: [...t.rows.map((r) => [r.name, r.debit ? num(r.debit) : '', r.credit ? num(r.credit) : '']), ['**Total**', `**${num(t.debit)}**`, `**${num(t.credit)}**`]],
  };
}

/** One journal entry: its debits, its credits, and the words that explain it. */
export interface JournalEntry {
  dr: [string, number][];
  cr: [string, number][];
  why: string;
}

export function journal(caption: string, entries: readonly JournalEntry[]): Table {
  return {
    caption,
    head: ['Particulars', 'Dr. ₹', 'Cr. ₹'],
    rows: entries.flatMap((e, i) => [
      ...e.dr.map(([name, x], k) => [`${k === 0 ? `${i + 1}. ` : ''}${name} A/c Dr.`, num(x), '']),
      ...e.cr.map(([name, x], k) => [`To ${name} A/c${k === e.cr.length - 1 ? ` (${e.why})` : ''}`, '', num(x)]),
    ]),
  };
}

export const posting = (dr: string, cr: string, amount: number): Posting => ({ dr, cr, amount });
