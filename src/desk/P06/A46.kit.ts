/** Shared by the written questions on the end or sale of a firm (A46 to A50): the pieces of A42 with short forms for shares and readers. */
import type { Table } from '@/content/types';
import type { DeskSheet } from '../types';
import { grab, sum } from './A42.kit';
import { num } from './kit';

export { asked, balanceSheet, grab, journal, listed, money, partnersAccount, partnersTable, people, ratioIn, row, rowIf, sum, whole, type JournalLine } from './A42.kit';
export { account, agrees, clean, figure, holds, inr, num, pickFirm, step, unitsFor, type Entry } from './kit';

export const at = (xs: readonly number[], i: number): number => xs[i] ?? 0;
/** Rounded to paise, so that thirds do not leave a trace. */
export const r2 = (o: Record<string, number>): Record<string, number> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100]));
/** The part of partner `i` when `x` is divided in `ratio`. */
export const part = (x: number, ratio: readonly number[], i: number): number => (x * at(ratio, i)) / sum(ratio);
/** A list with `x` in place `who` and 0 in the others. */
export const only = (who: number, x: number, n = 3): number[] => Array.from({ length: n }, (_, i) => (i === who ? x : 0));
/** A statement in columns: 0 is printed as a dash, and a figure below 0 with a minus sign. */
export const grid = (caption: string, heads: readonly string[], rows: readonly (readonly [string, ...(number | string)[]])[], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...heads],
  rows: rows.map(([l, ...xs]) => [l, ...xs.map((x) => (typeof x === 'string' ? x : Math.abs(x) < 1e-9 ? '—' : `${x < 0 ? '−' : ''}${num(Math.abs(x))}`))]),
});
/** `a + s × b`, place by place. */
export const plus = (a: readonly number[], b: readonly number[], s = 1): number[] => a.map((x, i) => x + s * at(b, i));
/** The amount beside a label on either side of a balance sheet of the question. */
export function sheetFigure(s: DeskSheet, label: string, table = 0): number {
  for (const r of s.prompt.tables?.[table]?.rows ?? []) for (const c of [0, 2]) if (r[c] === label) return Number((r[c + 1] ?? '').replace(/[^\d]/g, ''));
  return NaN;
}
/** The rupee amount that follows a phrase of the question. */
export const after = (s: DeskSheet, phrase: string): number => grab(s, new RegExp(`${phrase}[^₹]*₹ ([\\d,]+)`));
export const RATIOS3 = [[3, 2, 1], [5, 3, 2], [4, 3, 1], [2, 2, 1], [4, 3, 2], [2, 1, 1], [5, 4, 3]] as const;
