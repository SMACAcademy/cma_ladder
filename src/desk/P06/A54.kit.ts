/** Pieces shared by the written questions of A54: a table with a column for each department, and sharing on a basis. */
import type { Table } from '@/content/types';
import { inr, num } from './kit';

export { pickChain, pickOffice, pickPair, pickThree, shareOut, total } from '@/generators/A/A54.shared';

/** Figures with a column for each department: no blank cells. */
export const grid = (heads: readonly string[], rows: readonly (readonly [string, readonly number[]])[], caption?: string): Table => ({
  ...(caption ? { caption } : {}),
  head: ['Particulars', ...heads],
  rows: rows.map(([l, xs]) => [l, ...xs.map(num)]),
});
export const rupeeHeads = (names: readonly string[]): string[] => names.map((n) => `${n} ₹`);
/** '₹ 12,000, ₹ 8,000 and ₹ 5,000, in all ₹ 25,000'. */
export const list = (xs: readonly number[]): string => `${xs.slice(0, -1).map(inr).join(', ')} and ${inr(xs.at(-1) as number)}, in all ${inr(xs.reduce((s, x) => s + x, 0))}`;
/** The profits, and the losses as positive figures. */
export const gains = (xs: readonly number[]): number[] => xs.map((x) => Math.max(0, x));
export const losses = (xs: readonly number[]): number[] => xs.map((x) => Math.max(0, -x));
