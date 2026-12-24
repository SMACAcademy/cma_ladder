/**
 * K27 to K30 shared pieces: what the variance topics of the Final use again and again. Amounts with a direction and the
 * templates for them come from the variance topics of Papers 8 and 12, so that names, signs and formulas are the same.
 */
import type { McqQuestion } from '@/content/types';
import type { CommonError } from '@/content/types';
import type { Rng } from '../rng';
import { cell, readNumber } from '../C/costing.shared';

export { COST_FLIP, HOURS_FLIP, SALES_FLIP, chain, plusMinus, side, signOf, signedAmount, signedIn, signedTemplate, twoMarks, way } from '../C/C40.shared';
export { ABSORPTION, MARGINAL, NO_STOCK } from '../C/C43.figures';

/** For lists that mix costs and sales, the direction is explained by the profit. */
export const PROFIT_FLIP = { mistake: 'Read the direction the wrong way round.', why: 'A favourable variance raises the profit and an adverse one lowers it.' };

/** Makers whose names say nothing of their trade. */
export const pickMaker = (rng: Rng): string =>
  rng.pick(['Kalindi Works', 'Vamsadhara Industries', 'Manjira Products', 'Banas Enterprises', 'Sabari Makers', 'Hemavati Industries', 'Luni Works', 'Koyna Products', 'Subarna Enterprises', 'Pranhita Makers', 'Bhima Industries', 'Tawi Products']);

/** All numbers in the cell beside a label: '2 kg at ₹ 30' gives [2, 30]. */
export const numbersIn = (q: Pick<McqQuestion, 'prompt'>, label: string, col = 1): number[] => [...(cell(q, label, col) ?? '').matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => readNumber(m[0]));

/** The first error becomes the key one, after a shuffle: for questions in which no slip is much more common than the others. */
export function anyKey(rng: Rng, errors: readonly CommonError<number>[]): CommonError<number>[] {
  return rng.shuffle([...errors]).map((e, i) => (i === 0 ? { ...e, key: true as const } : { value: e.value, mistake: e.mistake, why: e.why }));
}
