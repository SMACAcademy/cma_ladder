/** Shared by the written questions of the finance topics: yearly flows beside their factors, and statements that end in a present value. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Checkpoint, DeskSheet } from '../types';
import { num } from './kit';

export { grab, percentCheck, rupeeCheck, statement, unitCheck, type Row } from '../P08/C22.kit';

export const at = (xs: readonly number[], i: number): number => xs[i] as number;
/** Clears the noise that decimals leave behind: 9,10,609.9999999999 is 9,10,610. */
export const tidy = (x: number): number => Number(toDecimals(x, 6));
export const sum = (xs: readonly number[]): number => tidy(xs.reduce((a, b) => a + b, 0));
export const dot = (xs: readonly number[], ys: readonly number[]): number => tidy(xs.reduce((s, x, i) => s + x * at(ys, i), 0));
/** Years, hours or another measure that the label names. */
export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** A factor as a table prints it: '0.909', or '3.170'. */
export const factorText = (f: number, dp = 3): string => toDecimals(f, dp);
/** '₹ 4,500', or '−₹ 4,500' with a true minus sign. */
export const signed = (n: number): string => `${n < 0 ? '−' : ''}${formatRupees(Math.abs(n))}`;
/** '4,500', or '(4,500)', as in a column of figures. */
export const inColumn = (n: number): string => (n < 0 ? `(${num(-n)})` : num(n));

/** One line for each year, from `first`; numbers are money and strings are printed as they are. */
export function byYear(columns: readonly (readonly [head: string, cells: readonly (number | string)[]])[], first = 1, caption?: string): Table {
  const years = columns[0]?.[1].length ?? 0;
  return {
    ...(caption === undefined ? {} : { caption }),
    head: ['Year', ...columns.map(([h]) => h)],
    rows: Array.from({ length: years }, (_, i) => [String(i + first), ...columns.map(([, cells]) => (typeof cells[i] === 'number' ? inColumn(cells[i] as number) : String(cells[i])))]),
  };
}

/** Adds closing lines such as `['**Total**', '', '', '1,20,000']` to a table; short lines are filled with blanks. */
export const closing = (t: Table, ...lines: readonly (readonly string[])[]): Table => ({
  ...t,
  rows: [...t.rows, ...lines.map((l) => [...l, ...Array.from({ length: t.head.length - l.length }, () => '')])],
});

/** A present value table: year, cash flow, factor and present value, with the total below. */
export function presentValues(caption: string, flows: readonly number[], factors: readonly number[], rate: number, first = 1, total = 'Present value of the inflows'): Table {
  const pvs = flows.map((x, i) => x * at(factors, i));
  return closing(byYear([['Cash flow (₹)', flows], [`Factor at ${rate}%`, factors.map((f) => factorText(f))], ['Present value (₹)', pvs]], first, caption), [`**${total}**`, '', '', `**${inColumn(sum(pvs))}**`]);
}

/** A column of the printed table by years, found by the start of its heading. Brackets mean a minus figure. */
export function yearColumn(s: DeskSheet, head: string): number[] {
  const t = s.prompt.tables?.find((x) => x.head[0] === 'Year' && x.head.some((h) => h.startsWith(head)));
  const col = t?.head.findIndex((h) => h.startsWith(head)) ?? -1;
  return (t?.rows ?? []).map((r) => {
    const cell = r[col] ?? '';
    const n = Number(cell.replace(/[(),]/g, ''));
    return cell.startsWith('(') ? -n : n;
  });
}
