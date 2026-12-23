/**
 * Wording shared by the two cost sheet topics (C04 and C05): the lines that appear in lists of
 * costs, the stage at which each enters, and the conventions printed under the questions.
 */
import type { Rng } from '../rng';
import type { McqQuestion } from '@/content/types';
import { sum, valOr0 } from './costing.shared';

export const FACTORY = ['Factory rent', 'Repairs of factory machines', 'Salary of the works manager', 'Wages of the storekeeper', 'Power for the factory', 'Depreciation of factory machines'] as const;
export const SELLING = ['Advertisement', 'Commission on sales', 'Delivery van expenses', 'Showroom rent', 'Travelling expenses of salespeople'] as const;
/** Entries of the financial accounts that never enter a cost sheet. */
export const EXCLUDED = ['Income tax', 'Dividend paid', 'Interest on a loan', 'Loss on sale of an old machine'] as const;
export const ADMIN = 'Administration overheads';

export const NO_STOCKS = 'There were no opening or closing stocks of work in progress or finished goods.';
export const ADMIN_NOTE = 'The administration overheads relate to production.';

/** Sum of whichever of these lines the question prints. */
export const group = (q: McqQuestion, labels: readonly string[]): number => sum(labels.map((l) => valOr0(q, l)));
export const rowsOf = (labels: readonly string[], amountOf: () => number): [string, number][] => labels.map((l) => [l, amountOf()]);
export const some = (rng: Rng, labels: readonly string[], n: number): string[] => rng.shuffle([...labels]).slice(0, n);
export const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
export const total2 = (rows: readonly (readonly [string, number])[]): number => sum(rows.map((r) => r[1]));
