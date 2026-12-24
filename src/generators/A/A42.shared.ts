/**
 * Shared by the partnership topics A42 to A45: the partners and firms, readers of a printed ratio, and an adjusting
 * entry in one line. The question builders are those of the costing topics.
 */
import type { McqQuestion } from '@/content/types';
import { rupees } from '../C/costing.shared';

export { listed, people } from './A42.people';
export { twoMarks } from '../C/C10.shared';
export {
  RUPEES, amounts, cell, classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, money, percents, rupees,
  sceneTemplate, statementsTemplate, sum, tfTemplate, val, type Fact, type Scene,
} from '../C/costing.shared';

export const RATIOS2 = [[3, 2], [2, 1], [5, 3], [3, 1], [4, 3], [5, 4]] as const;
export const RATIOS3 = [[3, 2, 1], [5, 3, 2], [4, 3, 2], [2, 2, 1], [4, 3, 1], [5, 4, 3], [2, 1, 1]] as const;

/** Every ratio printed in the text, in order. */
export const ratiosIn = (q: Pick<McqQuestion, 'prompt'>): number[][] => [...q.prompt.text.matchAll(/\d+(?::\d+)+/g)].map((m) => m[0].split(':').map(Number));

/** One line for an adjustment through the partners' accounts: credits above 0, debits below. */
export function entryText(names: readonly string[], amounts: readonly number[]): string {
  const side = (sign: 1 | -1) => names.flatMap((n, i) => ((amounts[i] ?? 0) * sign > 0 ? [`${n} ${rupees(Math.abs(amounts[i] ?? 0))}`] : [])).join(', ');
  return `Debit ${side(-1)}; credit ${side(1)}`;
}

/** Whole rupees throughout. */
export const whole = (...xs: number[]): boolean => xs.every((x) => Number.isInteger(x));
