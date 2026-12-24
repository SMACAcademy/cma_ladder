/** T17 shared pieces: places where people or things wait, pairs of rates that give clean averages, and readers of the printed question. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { readNumber } from '../C/costing.shared';
import type { OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export interface Place {
  /** 'the tool room of Trishul Motors' */
  at: string;
  /** 'mechanics' */
  who: string;
  one: string;
  /** 'the storekeeper' */
  server: string;
}
const PLACES: Place[] = [
  { at: 'the tool room of Trishul Motors', who: 'mechanics', one: 'mechanic', server: 'the storekeeper' },
  { at: 'the ticket window of a small bus stand', who: 'passengers', one: 'passenger', server: 'the clerk' },
  { at: 'the fee counter of Kaveri College', who: 'students', one: 'student', server: 'the cashier' },
  { at: 'the weighbridge of Girnar Cements', who: 'trucks', one: 'truck', server: 'the weighbridge' },
  { at: 'the counter of Sanjeevani Medicals', who: 'customers', one: 'customer', server: 'the pharmacist' },
  { at: 'the gate of Pamban Shipyard', who: 'lorries', one: 'lorry', server: 'the guard' },
  { at: 'the enquiry desk of a district library', who: 'readers', one: 'reader', server: 'the librarian' },
  { at: 'the parcel counter of Vayu Couriers', who: 'senders', one: 'sender', server: 'the clerk' },
];
export const pickPlace = (rng: Rng): Place => rng.pick(PLACES);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Arrivals and services an hour. Times in minutes and average numbers have two decimal places at most. */
export const RATES: readonly (readonly [number, number])[] = [
  [6, 8], [6, 10], [8, 10], [9, 10], [9, 12], [9, 15], [12, 15], [10, 20], [12, 20], [15, 20], [16, 20], [18, 20], [12, 24], [18, 24],
  [15, 25], [20, 25], [21, 25], [15, 30], [18, 30], [24, 30], [27, 30], [30, 40], [32, 40], [36, 40], [36, 60], [45, 60], [48, 60],
];
export const drawRates = (rng: Rng, fits: (a: number, s: number) => boolean = () => true): readonly [number, number] => rng.pick(RATES.filter(([a, s]) => fits(a, s)));

export const SIMPLE = 'Arrivals follow the Poisson law and service times the exponential law. There is one server and one queue, first come, first served. All wait until they are served.';
export const LONG_RUN = 'The figures are averages over a long time.';
export const SYSTEM = '“In the system” means waiting or being served.';

const tidy = (n: number) => Math.round(n * 1e9) / 1e9;
/** '7.5', '2.25', '12'. */
export const short = (n: number): string => String(tidy(Math.round(n * 100) / 100));
export const TWO: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };
export const MINUTES: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)}`, roundingNote: 'Figures in the options are rounded to one decimal place.' };
export const WHOLE_PERCENT: OptionFormat = { dp: 0, text: (n) => `${n}%`, roundingNote: 'Rates in the options are rounded to the nearest whole per cent.' };

export const ratesTable = (p: Place, a: number, s: number) =>
  table(['Average', 'Number in an hour'], [[`Arrivals of ${p.who}`, String(a)], [`${cap(p.who)} that can be served`, String(s)]]);

type Q = Pick<McqQuestion, 'prompt'>;
/** The two rates of the printed table. */
export const readRates = (q: Q): [number, number] => {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  return [readNumber(rows[0]?.[1]), readNumber(rows[1]?.[1])];
};
/** The sum of n × its chance, for a queue whose chances fall by the same factor each time. */
export const meanBySum = (a: number, s: number, f: (n: number) => number): number => {
  let [total, chance] = [0, 1 - a / s];
  for (let n = 0; n < 3000; n++) { total += chance * f(n); chance *= a / s; }
  return total;
};
