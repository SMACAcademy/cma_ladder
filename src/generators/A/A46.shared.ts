/**
 * Shared by the topics on the end or sale of a firm (A46 to A50): short builders for figure questions, places of partners in
 * a list, and shares of an amount. The banks and readers are those of A42.
 */
import type { CommonError, Difficulty, McqQuestion, Table } from '@/content/types';
import { ratioText } from '@/engine/accounting/partnership';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, computedTextTemplate, err, figureTemplate, money, rupees, sum, twoMarks } from './A42.shared';

export {
  amounts, cell, classifyTemplate, err, fact, factTemplate, grab, item, listed, matchTemplate, money, people, percents, ratiosIn, rupees, sceneTemplate, statementsTemplate,
  sum, tfTemplate, twoMarks, val, whole, type Fact, type Scene,
} from './A42.shared';
export { ratioText } from '@/engine/accounting/partnership';

export const at = (xs: readonly number[], i: number): number => xs[i] ?? 0;
/** The part of partner `i` when `amount` is divided in `ratio`. */
export const part = (amount: number, ratio: readonly number[], i: number): number => (amount * at(ratio, i)) / sum(ratio);
export const r = rupees;

/**
 * Wrong results of an account that shows a profit (above 0) or a loss (below 0). The question names the side, so a slip
 * that lands on the other side is left out. The first one that remains is the common error. Null if fewer than three remain.
 */
export const onSameSide = (res: number, slips: readonly (readonly [value: number, mistake: string, why: string])[]): CommonError<number>[] | null => {
  const kept = slips.filter(([v]) => v !== 0 && v > 0 === res > 0);
  return kept.length < 3 ? null : kept.map(([v, mistake, why], i) => (i === 0 ? err(Math.abs(v), mistake, why, true) : err(Math.abs(v), mistake, why)));
};

export interface Parts {
  text: string;
  tables?: Table[];
  conventions?: string[];
  hints: string[];
  working: readonly (readonly [title: string, text: string])[];
  explanation: string;
  answer: number;
  errors: CommonError<number>[];
}
type Id = readonly [id: string, conceptId: string, difficulty: Difficulty];

/** A question whose options are rupee amounts; `check` works the answer out again from the printed question. */
export const figure = ([id, conceptId, difficulty]: Id, build: (rng: Rng) => Parts | null, check: (q: McqQuestion) => number): Template<McqQuestion> =>
  twoMarks(figureTemplate({
    id, conceptId, difficulty, format: RUPEES, check,
    build: (rng) => {
      const p = build(rng);
      return p && { ...p, working: p.working.map(([title, text]) => ({ title, text })) };
    },
  }));

/** The same with options in words or in another unit. */
export const wording = (
  [id, conceptId, difficulty]: Id,
  build: (rng: Rng) => (Omit<Parts, 'answer' | 'errors'> & { correct: string; errors: CommonError<string>[] }) | null,
  check: (q: McqQuestion) => string,
): Template<McqQuestion> =>
  twoMarks(computedTextTemplate({
    id, conceptId, difficulty, check,
    build: (rng) => {
      const p = build(rng);
      return p && { ...p, working: p.working.map(([title, text]) => ({ title, text })) };
    },
  }));

/** Rows of rupee amounts under 'Particulars' and '₹'. */
export const rows = (xs: readonly (readonly [string, number])[], caption?: string): Table => money(xs, ['Particulars', 'Amount'], caption);

/** One row for each partner, with a column for each figure. */
export const partnerRows = (names: readonly string[], heads: readonly string[], cols: readonly (readonly (number | string)[])[], caption?: string): Table => ({
  ...(caption === undefined ? {} : { caption }),
  head: ['Partner', ...heads],
  rows: names.map((n, i) => [n, ...cols.map((c) => (typeof c[i] === 'number' ? rupees(c[i] as number) : String(c[i])))]),
});

/** 'Asha, Bala and Charu share profits 3:2:1.' */
export const firmLine = (names: readonly string[], ratio: readonly number[]): string =>
  `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} share profits ${ratioText(ratio)}.`;
export const R3 = [[3, 2, 1], [5, 3, 2], [4, 3, 2], [2, 2, 1], [4, 3, 1], [5, 4, 3], [2, 1, 1]] as const;
export const pick3 = (rng: Rng): number[] => [...rng.pick(R3)];
