/** Shared by the written questions of T18: tables of chances with their ranges, and readers that look numbers up again. */
import type { Table } from '@/content/types';
import { rangesOf } from '@/engine/operations/simulation';
import { rangeText } from '@/generators/T/T18.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';

export const rangeTable = (name: string, values: readonly number[], chances: readonly number[], caption?: string): Table => {
  let sum = 0;
  return {
    ...(caption ? { caption } : {}),
    head: [name, 'Chance', 'Added up', 'Random numbers'],
    rows: rangesOf(chances).map((r, i) => [String(values[i]), `${chances[i]}%`, `${(sum += chances[i] as number)}%`, rangeText(r)]),
  };
};

const cells = (s: DeskSheet, t: number) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => r.map((c) => Number(c.replace(/[%₹,\s]/g, ''))));
/** Random numbers going down the page, one row for a day or an arrival. Side by side, eight days are too wide for a phone. */
export const tallNumbers = (period: string, columns: readonly (readonly [string, readonly number[]])[]): Table => ({
  head: [period, ...columns.map(([label]) => label)],
  rows: (columns[0]?.[1] ?? []).map((_, i) => [String(i + 1), ...columns.map(([, xs]) => String(xs[i]).padStart(2, '0'))]),
});
/** What the numbers in row `r` of table `t`, or in its column `r` if they go down the page, stand for, by a count of how many numbers each value of table `by` uses up. */
export function valuesOf(s: DeskSheet, by: number, t: number, r = 0): number[] {
  const pile = cells(s, by).flatMap(([value = NaN, chance = 0]) => Array.from({ length: chance }, () => value));
  const rows = cells(s, t);
  const numbers = rows.length > 2 ? rows.map((x) => x[r + 1] ?? NaN) : (rows[r] ?? []).slice(1);
  return numbers.map((n) => pile[n] ?? NaN);
}
export const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export const plus = (xs: readonly number[]): string => xs.join(' + ');

/** Runs by chance often miss what a question needs, so each attempt draws up to 60 of them. */
export const drawAgain = (build: (rng: Rng) => DeskSheet | null) => (rng: Rng): DeskSheet | null => {
  for (let i = 0; i < 60; i++) {
    const sheet = build(rng);
    if (sheet) return sheet;
  }
  return null;
};
