/** R16 shared pieces: currencies with their countries, inflation that suits them, and the wording of the conventions. */
import { roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { CHF, EUR, GBP, SGD, USD, type Ccy } from './R13.shared';

export { PAIRS, f6, pct, rateFor, rupeeRate, spotOf } from './R15.shared';
export * from './R13.shared';

const PLACES = new Map<Ccy, string>([[USD, 'the United States'], [EUR, 'the euro area'], [GBP, 'the United Kingdom'], [SGD, 'Singapore'], [CHF, 'Switzerland']]);
export const placeOf = (c: Ccy): string => PLACES.get(c) as string;
/** Yearly inflation in steps of a half per cent. */
export const inflIndia = (rng: Rng): number => rng.int(9, 16) / 2;
export const inflAbroad = (rng: Rng, top = 6): number => rng.int(2, top) / 2;
export const YEARLY = 'All rates are per cent a year and work once a year, with compounding.';
export const FOUR = 'Round to four decimal places.';
export const TWO = 'Round to two decimal places.';
export const GIVES = (c: Ccy): string => `The rate of exchange gives the rupees for one ${c.one}.`;
export const growthText = (pct: number): string => roundTo(1 + pct / 100, 6).toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 6 });
export const NUMBER = { dp: 1, text: (n: number) => roundTo(n, 1).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), roundingNote: 'Index numbers in the options are rounded to one decimal place.' };
