/** Shared by the written questions on final accounts (A38 to A41): balance sheets, lists of balances, and readers for `verify`. */
import type { Table } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { figure, num } from './kit';

export { pickPerson } from '@/generators/A/A38.shared';

export type Line = readonly [label: string, amount: number];

const sum = (side: readonly Line[]) => side.reduce((s, [label, x]) => s + (label.startsWith('Less') ? -x : x), 0);

/** A two-sided statement: a balance sheet or a statement of affairs. Lines named 'Less: …' are taken off, and lines of nothing are left out. */
export function twoSided(caption: string, left: readonly Line[], right: readonly Line[], heads: readonly [string, string] = ['Capital and liabilities', 'Assets']): Table {
  const [a, b] = [left, right].map((side) => side.filter(([, x]) => x !== 0)) as [Line[], Line[]];
  const cell = (l: Line | undefined) => (l ? [l[0], num(l[1])] : ['', '']);
  const rows = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [...cell(a[i]), ...cell(b[i])]);
  return { caption, head: [heads[0], '₹', heads[1], '₹'], rows: [...rows, ['**Total**', `**${num(sum(a))}**`, '**Total**', `**${num(sum(b))}**`]] };
}

/** The trial balance of these debit and credit balances. */
export const trialBalance = (caption: string, debit: readonly Line[], credit: readonly Line[]): Table => {
  const total = (side: readonly Line[]) => num(side.reduce((s, x) => s + x[1], 0));
  return { caption, head: ['Account', 'Debit', 'Credit'], rows: [...debit.map(([l, x]) => [l, num(x), '—']), ...credit.map(([l, x]) => [l, '—', num(x)]), ['Total', total(debit), total(credit)]] };
};

/** A list with one money column, or one for each date. */
export const listOf = (caption: string, rows: readonly (readonly [string, ...number[]])[], columns: readonly string[] = ['₹'], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...columns],
  rows: rows.map(([l, ...xs]) => [l, ...xs.map((x) => (x === 0 ? 'Nil' : num(x)))]),
});

/** The figure beside a label, 0 for 'Nil' or a missing line. */
export const read = (s: DeskSheet, label: string, col = 1): number => {
  const x = figure(s, label, col);
  return Number.isNaN(x) ? 0 : x;
};
/** The figure beside a label in the debit or the credit column of a trial balance. */
export const balance = (s: DeskSheet, label: string): number => read(s, label, 1) || read(s, label, 2);

/** All rupee amounts of the notes under a question, in order. */
export const noteFigures = (s: DeskSheet): number[] => [...s.conventions.join(' ').matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
/** All percentages of the notes under a question, in order. */
export const notePercents = (s: DeskSheet): number[] => [...s.conventions.join(' ').matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));

export const check = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});
