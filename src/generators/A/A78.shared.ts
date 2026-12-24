/** Shared by the topics on banks (A78, A79): names of banks, figures in lakhs, and the provision rates as a line under a question. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import { count, type OptionFormat } from '../shared/objective';

const BANKS = ['Navkiran Bank Ltd', 'Setubandh Bank Ltd', 'Dhruvtara Bank Ltd', 'Himadri Bank Ltd', 'Meghdoot Bank Ltd', 'Anantara Bank Ltd', 'Samudra Bank Ltd', 'Chandanvan Bank Ltd', 'Tarang Bank Ltd', 'Vanshree Bank Ltd'] as const;
export const pickBank = (rng: Rng): string => rng.pick(BANKS);

/** '1,240' for a figure whose unit the question names. */
export const lk = (n: number): string => (Number.isInteger(n) ? count(n) : count(Math.trunc(n)) + toDecimals(Math.abs(n) % 1, 2).slice(1));
/** '₹ 1,240 lakh' */
export const lakh = (n: number): string => `₹ ${lk(n)} lakh`;

/** Options with two decimals and no rupee sign, for figures in lakhs. */
export const TWO_PLACES: OptionFormat = { dp: 2, text: (n) => count(Math.trunc(n)) + toDecimals(Math.abs(n) % 1, 2).slice(1), roundingNote: 'Figures in the options are rounded to two decimal places.' };

/** A list of labels with one or more columns of figures in lakhs of rupees. */
export const lakhs = (rows: readonly (readonly [string, ...number[]])[], heads: readonly string[] = ['₹ lakh'], first = 'Particulars', caption?: string): Table =>
  table([first, ...heads], rows.map(([l, ...xs]) => [l, ...xs.map(lk)]), caption);

export const NPA_RATES = 'Provision rates: sub-standard 15%, or 25% where the loan was unsecured from the start. Doubtful: 100% of the part without security; on the secured part 25% up to one year, 40% for one to three years, 100% after that. Loss: 100%.';
