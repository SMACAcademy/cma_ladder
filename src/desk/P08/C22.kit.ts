/** Shared by the written questions of the marginal and standard costing topics (C22 to C26): statements in columns, and rates with paise. */
import type { Table } from '@/content/types';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Checkpoint, DeskSheet } from '../types';
import { inr, num } from './kit';

/** A line of a statement: its name, then one figure for each column. 'Less: …' is taken off; a null figure is blank and 0 is written 'Nil'. */
export type Row = readonly [label: string, ...figures: (number | string | null)[]];

const written = (x: number | string | null): string => (x === null ? '' : typeof x === 'string' ? x : x === 0 ? 'Nil' : x < 0 ? `(${num(-x)})` : num(x));
const bold = (s: string, on: boolean) => (on && s !== '' ? `**${s}**` : s);

/** A statement whose lines in `**bold**` are totals. */
export function statement(caption: string, columns: readonly string[], rows: readonly Row[]): Table {
  return {
    caption,
    head: ['Particulars', ...columns],
    rows: rows.map(([label, ...xs]) => [label, ...xs.map((x) => bold(written(x), label.startsWith('**')))]),
  };
}

/** '₹ 42', or '₹ 42.50' when there are paise. */
export const rate = (n: number): string => (isWhole(n) ? inr(n) : formatRupees(n, { paise: true }));

export const rupeeCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 1): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** The number that a pattern finds in the text of the question. */
export const grab = (s: DeskSheet, re: RegExp): number => Number((re.exec(s.prompt.text)?.[1] ?? 'NaN').replace(/,/g, ''));

export const unitCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'units', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});
export const percentCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'percent', value, tolerance: 0, look, ...(fromOwn ? { fromOwn } : {}),
});
