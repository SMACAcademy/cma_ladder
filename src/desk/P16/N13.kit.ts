/** Shared by the written questions on the learning curve: a table of factors, hours read back from it, and wording. */
import type { Table } from '@/content/types';
import { f3, factor } from '@/generators/N/N13.shared';
import type { DeskSheet } from '../types';
import { at } from './K21.kit';

export { BUILT, MODEL, clean, f3, factor, hoursFor, isClean } from '@/generators/N/N13.shared';
export const sorted = (xs: readonly number[]): number[] => [...new Set(xs)].sort((a, b) => a - b);
/** Factors by number of units, one column for each rate. */
export const factorTable = (xs: readonly number[], rates: readonly number[]): Table => ({
  caption: 'Factor of the curve: average time of all units made so far, as a part of the first time',
  head: ['Units made', ...rates.map((r) => `${r}%`)],
  rows: sorted(xs).map((x) => [String(x), ...rates.map((r) => f3(factor(x, r)))]),
});
/** Total hours for x units, from a printed table of factors. */
export function readHours(s: DeskSheet, table: number, col: number, first: number): (x: number) => number {
  const rows = s.prompt.tables?.[table]?.rows ?? [];
  return (x) => {
    if (x === 0) return 0;
    const row = rows.findIndex((r) => r[0] === String(x));
    return row < 0 ? NaN : Math.round(first * x * at(s, table, row, col) * 1e6) / 1e6;
  };
}
/** 'surplus of' or 'loss of'. */
export const word = (x: number): string => (x >= 0 ? 'surplus' : 'loss');
export const months = (n: number): string => `${n} ${n === 1 ? 'month' : 'months'}`;
