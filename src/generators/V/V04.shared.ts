/** V04 shared pieces: firms with a project, pairs of a real rate and inflation, factor tables, and what the questions take for granted. */
import { roundTo, toDecimals } from '@/engine/math/round';
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { moneyRate } from '@/engine/investment/inflation';
import type { Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';

export * from '../F/finance.shared';

export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
/** Clears the noise of decimals. */
export const tidy = (x: number): number => roundTo(x, 6);
export const near = (x: number): number => roundTo(x, 0);
/** '13.4%' */
export const pct = (x: number): string => `${tidy(x)}%`;
/** '1.05', for a growth factor. */
export const times = (p: number): string => String(tidy(1 + p / 100));

/** '³', for a power up to 5. */
export const raised = (n: number): string => at(['', '', '²', '³', '⁴', '⁵'], n);

export interface Venture {
  firm: string;
  /** 'a biscuit line' */
  thing: string;
  one: string;
  /** What it sells: 'biscuits'. */
  goods: string;
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Amrut Foods Ltd', thing: 'a biscuit line', one: 'line', goods: 'biscuits' },
  { firm: 'Tantuja Fabrics Ltd', thing: 'a weaving shed', one: 'shed', goods: 'cloth' },
  { firm: 'Mrittika Tiles Ltd', thing: 'a tile kiln', one: 'kiln', goods: 'floor tiles' },
  { firm: 'Vanya Papers Ltd', thing: 'a paper bag plant', one: 'plant', goods: 'paper bags' },
  { firm: 'Dugdha Ltd', thing: 'a cheese unit', one: 'unit', goods: 'cheese' },
  { firm: 'Kancha Bottles Ltd', thing: 'a glass furnace', one: 'furnace', goods: 'glass bottles' },
  { firm: 'Sugandh Soaps Ltd', thing: 'a soap plant', one: 'plant', goods: 'soap' },
  { firm: 'Taar Cables Ltd', thing: 'a cable line', one: 'line', goods: 'cables' },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);

/** Real rate and inflation whose money rate has one decimal at most. */
export const PAIRS: readonly (readonly [real: number, inflation: number])[] = [[10, 4], [10, 6], [8, 5], [12, 5], [5, 8], [10, 3], [5, 6], [10, 7], [15, 4]];
export const drawRates = (rng: Rng): { real: number; inflation: number; money: number } => {
  const [real, inflation] = rng.pick(PAIRS);
  return { real, inflation, money: tidy(moneyRate(real, inflation)) };
};

export const factorsAt = (rate: number, years: number): number[] => pvFactors(rate, years, 3);
/** The sum of the printed factors, as a learner adds them up. */
export const factorSum = (rate: number, years: number): number => roundTo(factorsAt(rate, years).reduce((a, b) => a + b, 0), 3);
export const annuity = (rate: number, years: number): number => annuityFactor(rate, years, 3);
export const f3 = (x: number): string => toDecimals(x, 3);
/** One column of factors for each rate, years down the page. */
export const factorSheet = (rates: readonly number[], years: number): Table =>
  table(['Year', ...rates.map((r) => `Factor at ${pct(r)}`)], Array.from({ length: years }, (_, i) => [`Year ${i + 1}`, ...rates.map((r) => f3(at(factorsAt(r, years), i)))]));

export const END = 'The outlay is paid now. Every other flow comes at the end of its year.';
export const FROM_NOW = 'Amounts at today’s prices have their first rise in year 1.';
export const TAX_AT_ONCE = 'Tax is paid at the end of the year to which it belongs.';
export const ROUND = 'Work to the nearest rupee, with the factors given.';
export const NO_TAX = 'Ignore tax.';
