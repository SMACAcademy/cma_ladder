/** T02 shared pieces: sellers and their goods, option formats, tables of past demand, and readers of the printed question. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { count, readNumber } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export interface Seller {
  firm: string;
  /** 'blankets' */
  goods: string;
}
const SELLERS: Seller[] = [
  { firm: 'Himadri Woollens', goods: 'blankets' },
  { firm: 'Sagar Lights', goods: 'table lamps' },
  { firm: 'Navya Kitchens', goods: 'pressure cookers' },
  { firm: 'Kaustubh Cycles', goods: 'bicycles' },
  { firm: 'Mrinal Papers', goods: 'exercise books' },
  { firm: 'Girnar Pumps', goods: 'water pumps' },
  { firm: 'Alaknanda Stoves', goods: 'camping stoves' },
  { firm: 'Tarang Audio', goods: 'loudspeakers' },
  { firm: 'Prerna Bags', goods: 'travel bags' },
  { firm: 'Vasundhara Tools', goods: 'garden tools' },
  { firm: 'Dakshin Clocks', goods: 'wall clocks' },
  { firm: 'Manas Toys', goods: 'wooden toys' },
];
export const pickSeller = (rng: Rng): Seller => rng.pick(SELLERS);

export const UNITS: OptionFormat = { dp: 0, text: (n) => count(n), roundingNote: 'Figures in the options are rounded to the nearest whole number.' };
export const ONE_PLACE: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const TWO_PLACES: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** `n` months in a row that do not cross the end of the year, and the month after them. */
export function pickMonths(rng: Rng, n: number): { past: string[]; next: string; after: string } {
  const from = rng.int(0, 10 - n);
  return { past: MONTH_NAMES.slice(from, from + n), next: MONTH_NAMES[from + n] as string, after: MONTH_NAMES[from + n + 1] as string };
}

export const salesTable = (periods: readonly string[], xs: readonly number[], head = 'Month', what = 'Sales (units)'): Table => table([head, what], periods.map((p, i) => [p, count(xs[i] as number)]));

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

/** All numbers of one column of the first table, from top to bottom. */
export const column = (q: Pick<McqQuestion, 'prompt'>, col = 1, t = 0): number[] => (q.prompt.tables?.[t]?.rows ?? []).map((r) => readNumber(r[col]));
/** Every number in the text of the question. */
export const numbersIn = (s: string): number[] => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => readNumber(m[0]));

export const plus = (xs: readonly number[]): string => xs.map((x) => count(x)).join(' + ');
/** A signed figure as it is written in a sum: '+ 40' or '− 40'. */
export const signed = (n: number): string => (n < 0 ? `−${count(-n)}` : `+${count(n)}`);
export const dec = (n: number, dp = 2): string => String(Number(toDecimals(n, dp)));

/** The first of up to 200 draws that is fit, so that a question rarely has to be drawn again as a whole. */
export function drawUntil<T>(draw: () => T | null): T | null {
  for (let i = 0; i < 200; i++) {
    const out = draw();
    if (out !== null) return out;
  }
  return null;
}
