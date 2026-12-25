/**
 * N16 shared pieces: firms whose sales follow the seasons of India, quarters of a year that begins in April, seasonal
 * indices and amounts that fit the goods, and readers of the printed question. N17 uses the tables too.
 */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { count, readNumber } from '../C/costing.shared';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';

export { at, again, oneOf, twoMarks } from './N10.shared';

export const QUARTERS = ['April to June', 'July to September', 'October to December', 'January to March'] as const;
export const SHORT = ['Apr – Jun', 'Jul – Sep', 'Oct – Dec', 'Jan – Mar'] as const;
/** The year that begins in April of `y`: '2023-24'. */
export const yearName = (y: number): string => `${y}-${String((y + 1) % 100).padStart(2, '0')}`;

export interface Trade {
  firm: string;
  goods: string;
  /** Sales of the four quarters in per cent of an average quarter, in a year with a strong season. */
  shape: readonly [number, number, number, number];
  /** A month in the strongest and one in the weakest quarter. */
  high: string;
  low: string;
}
const TRADES: readonly Trade[] = [
  { firm: 'Ushma Heaters', goods: 'room heaters', shape: [50, 70, 160, 120], high: 'December', low: 'May' },
  { firm: 'Vidyarthi Stationers', goods: 'exercise books', shape: [160, 100, 60, 80], high: 'June', low: 'November' },
  { firm: 'Haritima Sprayers', goods: 'crop sprayers', shape: [90, 150, 110, 50], high: 'July', low: 'March' },
  { firm: 'Phalgun Colours', goods: 'packs of holi colours', shape: [60, 70, 110, 160], high: 'February', low: 'June' },
  { firm: 'Madhuban Sherbets', goods: 'bottles of sherbet', shape: [160, 90, 50, 100], high: 'May', low: 'December' },
  { firm: 'Purvai Coolers', goods: 'air coolers', shape: [170, 70, 40, 120], high: 'May', low: 'November' },
  { firm: 'Chaitali Quilts', goods: 'quilts', shape: [50, 80, 160, 110], high: 'November', low: 'April' },
  { firm: 'Rasraj Sweets', goods: 'boxes of sweets', shape: [70, 110, 150, 70], high: 'October', low: 'June' },
  { firm: 'Nishita Raincoats', goods: 'raincoats', shape: [140, 150, 50, 60], high: 'July', low: 'December' },
  { firm: 'Jyotika Lamps', goods: 'festival lamps', shape: [50, 110, 170, 70], high: 'October', low: 'May' },
];
export const pickTrade = (rng: Rng): Trade => rng.pick(TRADES);

/** Seasonal indices that add to 400, in steps of 5, with a strong or a mild season. */
export function seasonOf(rng: Rng, t: Trade): number[] {
  const k = rng.pick([0.5, 0.6, 0.7, 0.8, 0.9, 1]);
  const three = t.shape.slice(0, 3).map((s) => Math.round((100 + k * (s - 100)) / 5) * 5);
  return [...three, 400 - three.reduce((a, b) => a + b, 0)];
}
/** Seasonal amounts that add to nil, in steps of `by`, for an average quarter of `size`. */
export function amountsOf(rng: Rng, t: Trade, size: number, by: number): number[] {
  const k = rng.pick([0.4, 0.5, 0.6, 0.7]);
  const three = t.shape.slice(0, 3).map((s) => Math.round((k * (s - 100) * size) / 100 / by) * by);
  const last = -three.reduce((a, b) => a + b, 0);
  return [...three, last === 0 ? 0 : last];
}

/** '+ 40' or '− 40', and '0'. */
export const sg = (n: number): string => (n === 0 ? '0' : `${n < 0 ? '−' : '+'} ${count(Math.abs(n))}`);
/** '40' or '−40', with decimals only where they are needed. */
export const plain = (n: number, dp = 2): string => { const s = String(Number(toDecimals(Math.abs(n), dp))); const [w, d] = s.split('.') as [string, string | undefined]; return `${n < 0 && Number(s) !== 0 ? '−' : ''}${count(Number(w))}${d ? `.${d}` : ''}`; };
export const readSigned = (s: string | undefined): number => (/[−-]/.test(s ?? '') ? -1 : 1) * readNumber(s);

export const POINTS: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };

/** Years down the page, quarters across. */
export const yearsTable = (from: number, rows: readonly (readonly number[])[], caption?: string): Table =>
  table(['Year', ...SHORT], rows.map((r, i) => [yearName(from + i), ...r.map((x) => count(x))]), caption);
export const listTable = (head: string, periods: readonly string[], columns: readonly (readonly [string, readonly number[]])[]): Table =>
  table([head, ...columns.map((c) => c[0])], periods.map((p, i) => [p, ...columns.map((c) => plain(c[1][i] as number))]));

/** All numbers of one column of a printed table. */
export const column = (q: Pick<McqQuestion, 'prompt'>, col = 1, t = 0): number[] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => readSigned(r[col]));
export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export const plus = (xs: readonly number[]): string => xs.map((x) => plain(x)).join(' + ');
/** Small shifts that add to nil, so that figures look like life and an average stays as it is. */
export function noise(rng: Rng, n: number, size: number, by = 1): number[] {
  const xs = Array.from({ length: n - 1 }, () => rng.int(-size, size) * by);
  return rng.shuffle([...xs, -total(xs)].map((x) => (x === 0 ? 0 : x)));
}
