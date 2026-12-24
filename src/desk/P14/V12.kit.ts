/** Shared by the written questions of V12: firms with a plant, tables of chances, number ranges, and spreads worked in ₹ lakh. */
import { drawn, expectedValue } from '@/engine/operations/simulation';
import { mean } from '@/engine/stats/averages';
import { standardDeviation } from '@/engine/stats/dispersion';
import type { Rng } from '@/generators/rng';
import { at, dec } from './V10.kit';

export * from './V10.kit';

const PLANTS = [
  { firm: 'Pratibimba Paper', plan: 'a mill for recycled paper' },
  { firm: 'Suvahini Boats', plan: 'a yard for fishing boats' },
  { firm: 'Gavaksha Glass', plan: 'a furnace for window glass' },
  { firm: 'Hemakuta Spices', plan: 'a mill for spices' },
  { firm: 'Snehal Yarns', plan: 'a dye house for yarn' },
  { firm: 'Aranyak Herbs', plan: 'a plant for herbal oils' },
] as const;
export const pickPlace = (rng: Rng) => rng.pick(PLANTS);

export interface Unsure {
  values: readonly number[];
  chances: readonly number[];
}
export const two = (n: number): string => String(n).padStart(2, '0');
/** '00–29' for each value, in the order of the table. */
export const ranges = (u: Unsure): string[] => u.chances.map((c, i) => { const from = u.chances.slice(0, i).reduce((a, b) => a + b, 0); return `${two(from)}–${two(from + c - 1)}`; });
export const draw = (u: Unsure, n: number): number => at(drawn(u.values, u.chances, [n]), 0);
export const longRun = (u: Unsure): number => expectedValue(u.values, u.chances);
export const RULE = 'The numbers 00 to 99 are given to the values in the order of the tables, beginning with 00.';
export const LAKH_NOTE = 'Round to whole rupees. The standard deviation, with the number of runs as divisor, may be worked out in ₹ lakh with two decimals.';
/** ₹ 12,34,567 as '12.35', for sums of squares that can be followed on paper. */
export const inLakh = (x: number): string => dec(x / 1_00_000, 2);
export const average = mean;
export const spread = (xs: readonly number[]): number => standardDeviation(xs);
/** Root of the mean squared distance from a given middle, which may be the learner's own. */
export const around = (xs: readonly number[], middle: number): number => Math.sqrt(xs.reduce((s, x) => s + (x - middle) ** 2, 0) / xs.length);
export const squaresLine = (xs: readonly number[], middle: number): string =>
  `Squared distances from the average, in ₹ lakh: ${xs.map((x) => dec(((x - middle) / 1_00_000) ** 2, 2)).join(' + ')} = ${dec(xs.reduce((s, x) => s + ((x - middle) / 1_00_000) ** 2, 0), 2)}.`;
export const pickChances = (rng: Rng): readonly number[] => rng.pick([[30, 50, 20], [20, 50, 30], [25, 50, 25], [25, 45, 30], [40, 35, 25], [15, 60, 25], [35, 45, 20]]);
