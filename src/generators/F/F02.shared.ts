/** F02 shared pieces: factors as a table prints them, and the conventions of money over time. */
import { fvAnnuity, growth } from '@/engine/finance/annuity';
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { OptionFormat } from './finance.shared';

export * from './finance.shared';

/** Factors to three decimals. */
export const pv = (rate: number, n: number): number => pvFactor(rate, n, 3);
export const pva = (rate: number, n: number): number => annuityFactor(rate, n, 3);
export const fv = (rate: number, n: number): number => roundTo(growth(rate, n), 3);
export const fva = (rate: number, n: number): number => roundTo(fvAnnuity(1, rate, n), 3);

export const at = (xs: readonly number[], i: number): number => xs[i] as number;

/** '9.0 years' */
export const YEARS_1: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} years`, roundingNote: 'Years in the options are rounded to one decimal place.' };

export const END = 'Each payment comes at the end of its year. Interest is compounded once a year.';
export const USE_FACTORS = 'Use the factors given, and no other rounding.';
