/** V12 shared pieces: uncertain factors with their tables, random numbers, and readers. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { drawn, expectedValue } from '@/engine/operations/simulation';
import { count } from '../C/costing.shared';
import type { Rng } from '../rng';
import { PLANTS, at, rowsOf, tidy, type Plant } from './V10.shared';

export { at, dec, evenly, keyed, LAKHS, lakh, lakh2, lakhs, patiently, pct, pickPlant, rowsOf, tidy, twoMarks } from './V10.shared';

/** Firms whose plant turns out goods that are sold by the unit, for questions with a price or a contribution per unit. */
const MAKERS = PLANTS.filter((p) => ['Taruvar Plywood', 'Kshira Foods', 'Nirmal Recycling', 'Megha Cold Chain'].includes(p.firm));
export const pickMaker = (rng: Rng): Plant => rng.pick(MAKERS);

export const two = (n: number): string => String(n).padStart(2, '0');
export const RULE = 'The numbers 00 to 99 are given to the values in the order of the table, beginning with 00.';

export interface Unsure {
  /** Head of the column, with its unit. */
  head: string;
  values: number[];
  chances: number[];
}
const THREE = [[30, 50, 20], [20, 50, 30], [25, 50, 25], [25, 45, 30], [40, 35, 25], [15, 60, 25], [35, 45, 20]] as const;
const FOUR = [[15, 35, 30, 20], [20, 30, 35, 15], [10, 40, 30, 20], [25, 30, 25, 20], [10, 25, 45, 20], [15, 25, 40, 20]] as const;
export const pickChances = (rng: Rng, n: 3 | 4): number[] => [...(n === 3 ? rng.pick(THREE) : rng.pick(FOUR))];
/** Values in equal steps from the lowest one. */
export const unsure = (rng: Rng, head: string, from: number, by: number, n: 3 | 4 = 3): Unsure => ({ head, values: Array.from({ length: n }, (_, i) => tidy(from + i * by)), chances: pickChances(rng, n) });
export const draw = (u: Unsure, n: number): number => at(drawn(u.values, u.chances, [n]), 0);
export const longRun = (u: Unsure): number => tidy(expectedValue(u.values, u.chances));
/** The value with the highest chance. */
export const likeliest = (u: Unsure): number => at(u.values, u.chances.indexOf(Math.max(...u.chances)));
export const number = (rng: Rng): number => rng.int(0, 99);

export const unsureTable = (u: Unsure, caption?: string): Table => table([u.head, 'Chance'], u.values.map((v, i) => [count(v), `${at(u.chances, i)}%`]), caption);
export const numbersTable = (rows: readonly (readonly [string, number])[]): Table => table(['Factor', 'Random number'], rows.map(([l, n]) => [l, two(n)]));

type Q = Pick<McqQuestion, 'prompt'>;
export const readUnsure = (q: Q, t: number): Unsure => ({
  head: q.prompt.tables?.[t]?.head[0] ?? '',
  values: rowsOf(q, t).map((r) => Number((r[0] ?? '').replace(/,/g, ''))),
  chances: rowsOf(q, t).map((r) => Number((r[1] ?? '').replace('%', ''))),
});
export const readNumbers = (q: Q, t: number): number[] => rowsOf(q, t).map((r) => Number(r[1]));
/** '00–29' */
export function rangeText(u: Unsure, value: number): string {
  const i = u.values.indexOf(value);
  const from = u.chances.slice(0, i).reduce((a, c) => a + c, 0);
  return `${two(from)}–${two(from + at(u.chances, i) - 1)}`;
}
export const says = (u: Unsure, n: number): string => `${two(n)} lies in ${rangeText(u, draw(u, n))}`;
/** A signed whole number for a table. */
export const cellText = (x: number): string => `${x < 0 ? '−' : ''}${Math.abs(x)}`;
export const readCell = (s: string | undefined): number => (/^[−-]/.test(s ?? '') ? -1 : 1) * Number((s ?? '').replace(/^[−-]/, ''));
