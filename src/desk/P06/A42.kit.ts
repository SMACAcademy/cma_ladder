/** Shared by the written questions on partnership (A42 to A45): partners, capital accounts in columns, a journal, a balance sheet and readers. */
import type { Table } from '@/content/types';
import type { Checkpoint, DeskSheet } from '../types';
import { account, num, type Entry } from './kit';

export { listed, people } from '@/generators/A/A42.people';

export const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
/** Every rupee figure is whole, and may be zero or below. */
export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(x));

/** A line of a table or an account that has a figure for each partner: a figure of 0 is left blank. */
export const row = (label: string, xs: readonly number[]): Entry => [label, ...xs.map((x) => (x === 0 ? null : x))];
/** The same, or nothing when no partner has a figure. */
export const rowIf = (label: string, xs: readonly number[]): Entry[] => (xs.some((x) => x !== 0) ? [row(label, xs)] : []);

/** The accounts of all partners side by side; the last line of each side is added here as the balance carried down. */
export function partnersAccount(caption: string, names: readonly string[], debit: readonly Entry[], credit: readonly Entry[], carried = true): Table {
  const side = (es: readonly Entry[], i: number) => sum(es.map((e) => (e[i + 1] as number | null) ?? 0));
  const closing = names.map((_, i) => side(credit, i) - side(debit, i));
  const down = carried ? rowIf('To Balance c/d', closing.map((x) => Math.max(0, x))) : [];
  const up = carried ? rowIf('By Balance c/d', closing.map((x) => Math.max(0, -x))) : [];
  return account(caption, names, [...debit, ...down], [...credit, ...up]);
}

export type JournalLine = { dr: readonly (readonly [string, number])[]; cr: readonly (readonly [string, number])[]; why: string };

/** Journal entries in the usual form; lines of 0 are left out. */
export function journal(caption: string, entries: readonly JournalLine[]): Table {
  return {
    caption,
    head: ['Particulars', 'Debit ₹', 'Credit ₹'],
    rows: entries.flatMap((e) => [
      ...e.dr.filter(([, x]) => x !== 0).map(([name, x]) => [`${name} A/c Dr.`, num(x), '']),
      ...e.cr.filter(([, x]) => x !== 0).map(([name, x]) => [`To ${name} A/c`, '', num(x)]),
      [`(${e.why})`, '', ''],
    ]),
  };
}

/** A balance sheet with both totals; the sides must agree, or it throws. */
export function balanceSheet(caption: string, left: readonly (readonly [string, number])[], right: readonly (readonly [string, number])[]): Table {
  const [l, r] = [left, right].map((s) => sum(s.map(([, x]) => x))) as [number, number];
  if (Math.abs(l - r) > 1e-6) throw new Error(`${caption}: ${l} against ${r}`);
  const at = (s: readonly (readonly [string, number])[], i: number) => (s[i] ? [s[i][0], num(s[i][1])] : ['', '']);
  return {
    caption,
    head: ['Liabilities', '₹', 'Assets', '₹'],
    rows: [...Array.from({ length: Math.max(left.length, right.length) }, (_, i) => [...at(left, i), ...at(right, i)]), ['**Total**', `**${num(l)}**`, '**Total**', `**${num(r)}**`]],
  };
}

/** A table as it is printed in a question, where no cell may be empty. */
export const asked = (t: Table): Table => ({ ...t, rows: t.rows.map((r) => r.map((x) => (x === '' ? '—' : x))) });

/** A table of what is known about each partner. */
export const partnersTable = (names: readonly string[], rows: readonly (readonly [string, ...(number | string)[]])[], caption?: string): Table => ({
  ...(caption === undefined ? {} : { caption }),
  head: ['Particulars', ...names],
  rows: rows.map(([l, ...xs]) => [l, ...xs.map((x) => (typeof x === 'number' ? num(x) : x))]),
});

/** A figure to be typed, in whole rupees. */
export const money = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});

/** The number that a pattern finds in the question: its text first, then its conventions. */
export function grab(s: DeskSheet, re: RegExp): number {
  const m = re.exec(s.prompt.text) ?? re.exec(s.conventions.join('\n'));
  return Number((m?.[1] ?? 'NaN').replace(/,/g, ''));
}
/** The n-th ratio printed in the question. */
export const ratioIn = (s: DeskSheet, nth = 0): number[] => ([...`${s.prompt.text}\n${s.conventions.join('\n')}`.matchAll(/\d+(?::\d+)+/g)][nth]?.[0] ?? '').split(':').map(Number);
