/** V21 shared pieces: issuers and buyers of bonds, a table of factors, and conventions on yields. */
import type { Table } from '@/content/types';
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';
import { factorText } from './V02.shared';

export * from './V02.shared';
export { PAISE } from '../K/K16.shared';
export { patiently } from '../K/K19.shared';
export { YEARS } from '../shared/objective';

const ISSUERS = [
  'Kaladan Ports', 'Triveni Power', 'Malabar Highways', 'Saryu Water Works', 'Dhauladhar Cement', 'Indus Gas Lines',
  'Konkan Shipyards', 'Vindhya Steel', 'Pranhita Rail Works', 'Chilika Wind Farms', 'Nallamala Telecom', 'Kaimur Housing Finance',
] as const;
export const pickIssuer = (rng: Rng): string => rng.pick(ISSUERS);
const BUYERS = ['Ishani', 'Harpreet', 'Devika', 'Farhan', 'Lakshmi', 'Joseph', 'Meenal', 'Tenzin', 'Rukmini', 'Arvind'] as const;
export const pickBuyer = (rng: Rng): string => rng.pick(BUYERS);

export const FACE = 1000;
/** A sum with its paise: ₹ 1,040.37. */
export const paise = (x: number): string => formatRupees(x, { paise: true });
export const YEARLY = 'Coupons are paid once a year, the next one in one year.';
export const HALF_YEARLY = 'The yield is a yearly rate compounded half-yearly: one half-year takes half of it.';
export const USE_FACTORS = 'Use the factors given.';

/** Factors by rate (down) and number of periods (across), as `[annuity periods, single periods]`. */
export function factorTable(rates: readonly number[], annuity: readonly number[], single: readonly number[], period = 'years'): Table {
  return {
    head: ['Rate', ...annuity.map((n) => `₹ 1 at the end of each of ${n} ${period}`), ...single.map((n) => `₹ 1 after ${n} ${period}`)],
    rows: rates.map((r) => [`${r}%`, ...annuity.map((n) => factorText(annuityFactor(r, n, 3))), ...single.map((n) => factorText(pvFactor(r, n, 3)))]),
  };
}
/** A factor read back from the printed table: annuity ('each of 5') or single ('after 5'). */
export function printedFactor(q: { prompt: { tables?: Table[] } }, rate: number, words: string): number {
  const t = q.prompt.tables?.[0];
  const col = t?.head.findIndex((h) => h.includes(`${words} `)) ?? -1;
  return Number(t?.rows.find((r) => r[0] === `${rate}%`)?.[col]);
}
