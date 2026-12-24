/** Shared by the written questions of the ratio and statement topics (F09 to F14): the finance kit, and a balance sheet that shows both sides. */
import type { Table } from '@/content/types';
import { statement, sum, type Row } from './finance.kit';
import { num } from './kit';

export { grab, inColumn, percentCheck, plainCheck, rupeeCheck, signed, statement, sum, type Row } from './finance.kit';
export * from './kit';

/** Companies that may be compared with one another; the names say nothing of the trade. */
export const PAIRS = [['Palar Ltd', 'Noyyal Ltd'], ['Tungabhadra Ltd', 'Malaprabha Ltd'], ['Hemavati Ltd', 'Kabini Ltd'], ['Sharavati Ltd', 'Netravati Ltd']] as const;

/** Lines of one side of a balance sheet, closed by their total. */
export const withTotal = (rows: readonly Row[], label = 'Total'): Row[] => [...rows, [`**${label}**`, ...rows[0]!.slice(1).map((_, i) => sum(rows.map((r) => (typeof r[i + 1] === 'number' ? (r[i + 1] as number) : 0))))] as unknown as Row];

/** A balance sheet in one table: funds and liabilities, then assets, each with its total. */
export const balanceSheet = (caption: string, columns: readonly string[], funds: readonly Row[], assets: readonly Row[]): Table =>
  statement(caption, columns, [...withTotal(funds, 'Total of funds and liabilities'), ...withTotal(assets, 'Total of assets')]);

/** The balances of the question, each in rupees: `[label, figure]` or one figure for each column. */
export const given = (caption: string, columns: readonly string[], rows: readonly (readonly [string, ...(number | string)[]])[], first = 'Particulars'): Table => ({
  caption,
  head: [first, ...columns],
  rows: rows.map(([label, ...xs]) => [label, ...xs.map((x) => (typeof x === 'string' ? x : x === 0 ? '—' : x < 0 ? `(${num(-x)})` : num(x)))]),
});
