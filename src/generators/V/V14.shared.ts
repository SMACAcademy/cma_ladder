/** V14 shared pieces: leasing companies, tables of factors, and the rate read from an annuity factor. */
import type { Table } from '@/content/types';
import type { Rng } from '../rng';
import { toDecimals } from '@/engine/math/round';
import { annuity4, at, f4, factors4, pickUser, readNumber, table, type OptionFormat } from './V13.shared';

export * from './V13.shared';

export const LESSORS = ['Purnima Leasing', 'Akshaya Rentals', 'Suyog Lease Finance', 'Navrang Equipment', 'Dhruv Asset Hire', 'Mitra Leasing'] as const;
export const pickLease = (rng: Rng) => ({ ...pickUser(rng), lessor: rng.pick(LESSORS) });

export const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };

/** Factors by the end of years 1 to n, one column for each rate. */
export const yearly = (rates: readonly number[], n: number): Table =>
  table(['End of year', ...rates.map((r) => `Factor at ${r}%`)], Array.from({ length: n }, (_, i) => [String(i + 1), ...rates.map((r) => f4(at(factors4(r, n), i)))]));
/** The column of such a table for a rate; without a rate, the first one. */
export function columnOf(t: Table | undefined, rate?: number): number[] {
  const i = rate === undefined ? 1 : (t?.head ?? []).indexOf(`Factor at ${rate}%`);
  return (t?.rows ?? []).map((r) => readNumber(r[i]));
}
/** Annuity factors: one row for each number of years, one column for each rate. */
export const annuities = (rates: readonly number[], years: readonly number[]): Table =>
  table(['Annuity factor', ...rates.map((r) => `${r}%`)], years.map((y) => [`${y} years`, ...rates.map((r) => f4(annuity4(r, y)))]));
/** The rate whose factor in the row of `years` is nearest to `factor`. */
export function rateNear(t: Table | undefined, years: number, factor: number): number {
  const row = t?.rows.find((r) => r[0] === `${years} years`) ?? [];
  const gaps = row.slice(1).map((c) => Math.abs(readNumber(c) - factor));
  return readNumber(t?.head[gaps.indexOf(Math.min(...gaps)) + 1]);
}
/** All rupee figures of the question’s text. */
export const sumsIn = (s: string): number[] => [...s.matchAll(/₹ ([\d,]+\d|\d)/g)].map((m) => readNumber(m[1]));

export const NO_TAX = 'Leave tax out.';
export const LESSOR_RATE = 'The lessor has other income, so every deduction saves tax.';
