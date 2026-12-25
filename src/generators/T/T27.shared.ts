/** T27 shared pieces: works with machines that break down, records of breakdowns, and services on fixed dates. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { OptionFormat } from '../C/costing.shared';

export interface Shop {
  /** 'The weaving shed of Mayura Cloths' */
  where: string;
  many: string;
  one: string;
}
const SHOPS: Shop[] = [
  { where: 'The weaving shed of Mayura Cloths', many: 'looms', one: 'loom' },
  { where: 'The bottling hall of Himsagar Drinks', many: 'filling machines', one: 'machine' },
  { where: 'The depot of Sahyog Buses', many: 'buses', one: 'bus' },
  { where: 'The packing hall of Annapurna Rice', many: 'packing machines', one: 'machine' },
  { where: 'The press shop of Lohit Metals', many: 'presses', one: 'press' },
  { where: 'The printing hall of Aksharam Books', many: 'printing machines', one: 'machine' },
  { where: 'The yard of Tarini Port', many: 'cranes', one: 'crane' },
  { where: 'The sewing hall of Paridhan Shirts', many: 'sewing machines', one: 'machine' },
  { where: 'The cold store of Shital Foods', many: 'compressors', one: 'compressor' },
];
export const pickShop = (rng: Rng): Shop => rng.pick(SHOPS);

export const DEC2: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };
export const DEC1: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const PCT1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}%`, roundingNote: 'Rates in the options are rounded to one decimal place.' };
export const RUPEE: OptionFormat = { dp: 0, text: (n) => formatRupees(n), roundingNote: 'Amounts in the options are rounded to the nearest rupee.' };

export interface Record0 {
  /** `times[x]` is the number of months with x breakdowns. */
  times: number[];
  months: number;
  /** All breakdowns of the record. */
  all: number;
  mean: number;
}
/** A record of 20 to 50 months with 0 to 4 breakdowns each, the average having one or two decimal places. */
export function record(rng: Rng): Record0 | null {
  const months = rng.pick([20, 25, 40, 50]);
  const shape = rng.pick([[2, 5, 8, 4, 1], [1, 4, 6, 6, 3], [4, 7, 5, 3, 1], [1, 3, 5, 7, 4], [3, 8, 6, 2, 1]]);
  const times = shape.map((s) => Math.max(1, Math.round((s * months) / 20) + rng.int(-1, 1)));
  times[2] = (times[2] as number) + months - times.reduce((a, b) => a + b, 0);
  const all = times.reduce((a, n, x) => a + n * x, 0);
  const mean = all / months;
  if ((times[2] as number) < 1 || Math.abs(100 * mean - Math.round(100 * mean)) > 1e-9 || mean === 2) return null;
  return { times, months, all, mean };
}
export const recordTable = (r: Record0): Table => table(['Breakdowns in a month', 'Number of months'], r.times.map((n, x) => [x === 0 ? 'None' : String(x), String(n)]));

export const SERVICED = 'A machine that breaks down is repaired at the end of that month and is then as good as after a service.';
export const PLAN = 'All machines are serviced on the same day. Those that fail in between, and in the last month, are repaired at the end of the month in which they fail.';

export const failTable = (pct: readonly number[]): Table =>
  table(['Month after the service or repair', 'Share of machines that fails in this month'], pct.map((p, i) => [String(i + 1), `${p}%`]));
