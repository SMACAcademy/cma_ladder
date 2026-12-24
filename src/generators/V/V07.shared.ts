/** V07 shared pieces: ventures, factors as a table prints them, signed amounts and a template whose options are signed rupees. */
import type { CommonError, McqQuestion, Table } from '@/content/types';
import { rich } from '@/content/rich';
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, meta, withRetries, type Head } from '../C/costing.shared';
import { at, tidy } from '../K/K16.shared';
import { figureMcq, solution, type FigureFormat, type McqBody } from '../shared/objective';

export { INDEX, at, dec, keyed, pct, readCash, tidy, twoMarks, whole } from '../K/K16.shared';
export { evenly } from '../K/K20.shared';
export { patiently, rowsOf } from '../K/K19.shared';

export const LAKH = 1_00_000;

export interface Venture {
  firm: string;
  /** 'a ropeway to a hill temple' */
  plan: string;
  /** 'the ropeway' */
  it: string;
}
export const VENTURES: readonly Venture[] = [
  { firm: 'Hoysala Ropeways', plan: 'a ropeway to a hill temple', it: 'the ropeway' },
  { firm: 'Pulicat Salt Works', plan: 'a washery for table salt', it: 'the washery' },
  { firm: 'Tawang Teas', plan: 'a line for tea bags', it: 'the line' },
  { firm: 'Marwar Marbles', plan: 'a second cutting hall', it: 'the hall' },
  { firm: 'Bhoomi Drip Systems', plan: 'a plant for drip pipes', it: 'the plant' },
  { firm: 'Doab Cold Stores', plan: 'a cold store for potatoes', it: 'the cold store' },
  { firm: 'Zanskar Woollens', plan: 'a dye house', it: 'the dye house' },
  { firm: 'Ponni Rice Mills', plan: 'a mill for parboiled rice', it: 'the mill' },
  { firm: 'Deodar Doors', plan: 'a works for fire doors', it: 'the works' },
  { firm: 'Anupam Ferries', plan: 'a ferry across the bay', it: 'the ferry' },
];
export const pickVenture = (rng: Rng): Venture => rng.pick(VENTURES);
/** Owners of businesses in many trades. */
const GROUPS = ['Girnar Holdings', 'Sundarban Holdings', 'Mayura Holdings', 'Kaziranga Holdings', 'Swaraj Holdings', 'Chilika Holdings'] as const;
export const pickGroup = (rng: Rng): string => rng.pick(GROUPS);
/** Two different ventures. */
export const pickTwo = (rng: Rng): [Venture, Venture] => rng.shuffle(VENTURES).slice(0, 2) as [Venture, Venture];

/** Factors to three decimals, as in the usual tables. */
export const f3 = (ratePct: number, n: number): number => pvFactor(ratePct, n, 3);
export const a3 = (ratePct: number, n: number): number => annuityFactor(ratePct, n, 3);

/** ₹ 2,00,000 or −₹ 2,00,000. */
export const signed = (x: number): string => {
  const v = tidy(x);
  return v < 0 ? `−${formatRupees(-v)}` : formatRupees(v);
};
export const SIGNED: FigureFormat = { dp: 0, signed: true, text: (n) => signed(n), roundingNote: 'Amounts in the options are rounded to the nearest rupee.' };

export interface SignedParts {
  text: string;
  tables?: Table[];
  conventions?: string[];
  hints: string[];
  working: { title: string; text: string }[];
  explanation: string;
  answer: number;
  errors: CommonError<number>[];
}

/** A question whose options are rupee amounts that may lie below nil; `check` recomputes the answer from the printed question. */
export function signedTemplate(h: Head & { build: (rng: Rng) => SignedParts | null; check: (q: McqQuestion) => number }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || !isWhole(tidy(p.answer)) || Math.abs(p.answer) < 1000) return null;
      return figureMcq(rng, { prompt: rich(p.text, p.tables), conventions: p.conventions ?? [], ...solution(p), answer: tidy(p.answer), errors: p.errors, format: SIGNED });
    }),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && answerText(q) === signed(Math.round(tidy(h.check(q)))),
  };
}

/** `a × 0.909 + b × 0.826` with rupees. */
export const sumText = (xs: readonly number[], fs: readonly number[], show: (f: number) => string): string => xs.map((x, i) => `${signed(x)} × ${show(at(fs, i))}`).join(' + ');
