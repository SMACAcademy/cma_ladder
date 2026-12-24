/** T18 shared pieces: shops with an uncertain demand, tables of chances and of random numbers, and their readers. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { rangesOf, type Range } from '@/engine/operations/simulation';
import type { Rng } from '../rng';
import { sum } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export interface Shop {
  /** 'Annapurna Bakery' */
  firm: string;
  goods: string;
  one: string;
}
const SHOPS: Shop[] = [
  { firm: 'Annapurna Bakery', goods: 'loaves', one: 'loaf' },
  { firm: 'Kusum Flowers', goods: 'garlands', one: 'garland' },
  { firm: 'Metro News Corner', goods: 'papers', one: 'paper' },
  { firm: 'Jharna Dairy', goods: 'packets of curd', one: 'packet' },
  { firm: 'Swadist Tiffins', goods: 'meals', one: 'meal' },
  { firm: 'Himkan Ices', goods: 'ice blocks', one: 'block' },
  { firm: 'Sagar Fish Stall', goods: 'boxes of fish', one: 'box' },
  { firm: 'Vatika Salads', goods: 'salad bowls', one: 'bowl' },
];
export const pickShop = (rng: Rng): Shop => rng.pick(SHOPS);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const SHARING = 'The numbers 00 to 99 are given to the values in the order of the table, beginning with 00.';
export const two = (n: number): string => String(n).padStart(2, '0');
export const rangeText = (r: Range): string => `${two(r.from)} – ${two(r.to)}`;
const tidy = (n: number) => Math.round(n * 1e9) / 1e9;
export const plain = (n: number): string => String(tidy(n));

/** Whole numbers shown plainly, one decimal place where it is needed. */
export const FIGURE: OptionFormat = { dp: 1, text: (n) => String(n), roundingNote: 'Figures in the options are rounded to one decimal place.' };

/** `k` chances in per cent, each at least 5, that add up to 100. */
export function drawChances(rng: Rng, k: number, unit: 1 | 5 = 5): number[] | null {
  for (let i = 0; i < 60; i++) {
    const xs = Array.from({ length: k - 1 }, () => rng.int(Math.ceil(5 / unit), Math.floor(45 / unit)) * unit);
    const last = 100 - sum(xs);
    if (last >= 5 && last <= 45) return [...xs, last];
  }
  return null;
}
/** `k` values with equal steps. */
export const drawValues = (rng: Rng, k: number, starts: readonly number[], steps: readonly number[]): number[] => {
  const [start, by] = [rng.pick(starts), rng.pick(steps)];
  return Array.from({ length: k }, (_, i) => start + i * by);
};
export const drawNumbers = (rng: Rng, n: number): number[] => Array.from({ length: n }, () => rng.int(0, 99));

export const chanceTable = (name: string, values: readonly number[], chances: readonly number[], caption?: string): Table =>
  table([name, 'Chance'], values.map((v, i) => [String(v), `${chances[i]}%`]), caption);
export const numberTable = (period: string, rows: readonly (readonly [string, readonly number[]])[]): Table =>
  table([period, ...(rows[0]?.[1] ?? []).map((_, i) => String(i + 1))], rows.map(([label, xs]) => [label, ...xs.map(two)]));

/** '00 – 14: 20; 15 – 54: 30' */
export const rangesText = (values: readonly number[], chances: readonly number[]): string => rangesOf(chances).map((r, i) => `${rangeText(r)}: ${values[i]}`).join('; ');

type Q = Pick<McqQuestion, 'prompt'>;
const numeral = (s: string | undefined) => Number((s ?? '').replace(/[₹,%\s]/g, ''));
export const readChances = (q: Q, t = 0): { values: number[]; chances: number[] } => {
  const rows = q.prompt.tables?.[t]?.rows ?? [];
  return { values: rows.map((r) => numeral(r[0])), chances: rows.map((r) => numeral(r[1])) };
};
export const readNumbers = (q: Q, t: number, r = 0): number[] => (q.prompt.tables?.[t]?.rows[r] ?? []).slice(1).map(numeral);
/** The value for a number, found by adding up the chances until they pass it. */
export const lookUp = ({ values, chances }: { values: readonly number[]; chances: readonly number[] }, n: number): number => {
  let passed = 0;
  for (let i = 0; i < values.length; i++) {
    passed += chances[i] as number;
    if (n < passed) return values[i] as number;
  }
  return NaN;
};
