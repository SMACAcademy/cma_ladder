/** V13 to V15 shared pieces: firms with the thing they want to use, loan rates with their cost after tax, factors to four places, and lists of facts. */
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { rich, table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';
import { cell, dec, err, readNumber, rupees } from './V01.shared';

export * from './V01.shared';
export { PERCENT_0, flowsIn, flowsTable, sumIn } from './V02.shared';
export { rich, table };

export interface User {
  firm: string;
  /** 'delivery truck' */
  one: string;
}
export const USERS: readonly User[] = [
  { firm: 'Sagar Coldchain', one: 'cooling truck' },
  { firm: 'Vindhya Diagnostics', one: 'scanner' },
  { firm: 'Panchavati Bakers', one: 'tunnel oven' },
  { firm: 'Kalpataru Printers', one: 'printing press' },
  { firm: 'Shravan Builders', one: 'tower crane' },
  { firm: 'Manorama Textiles', one: 'dyeing machine' },
  { firm: 'Nandini Milk Foods', one: 'packing line' },
  { firm: 'Garuda Bus Lines', one: 'coach' },
  { firm: 'Amrita Laboratories', one: 'freeze dryer' },
  { firm: 'Trishul Quarries', one: 'stone crusher' },
];
export const pickUser = (rng: Rng): User => rng.pick(USERS);

/** Loan rate, tax rate, and what the loan costs after tax. */
export const TERMS = [[12, 25, 9], [16, 25, 12], [10, 30, 7], [20, 30, 14], [15, 40, 9], [10, 40, 6], [20, 40, 12], [14, 50, 7], [12, 30, 8.4]] as const;
export const pickTerms = (rng: Rng): { loan: number; tax: number; k: number } => {
  const [loan, tax, k] = rng.pick(TERMS);
  return { loan, tax, k };
};

/** Factors for the ends of years 1 to n, to four places. */
export const factors4 = (pct: number, n: number): number[] => pvFactors(pct, n, 4);
/** Annuity factor, to four places. */
export const annuity4 = (pct: number, n: number): number => annuityFactor(pct, n, 4);
export const f4 = (x: number): string => dec(x, 4);

/** Two columns: what it is, and the figure as text. */
export const list = (rows: readonly (readonly [string, string])[], caption?: string): Table => table(['Particulars', 'Figure'], rows.map((r) => [...r]), caption);
/** A figure of a `list`, found by the start of its label. */
export function item4(q: Pick<McqQuestion, 'prompt'>, start: string, col = 1): number {
  for (const t of q.prompt.tables ?? []) {
    const r = t.rows.find((x) => (x[0] ?? '').startsWith(start));
    if (r) return readNumber(r[col]);
  }
  return NaN;
}
export { cell };

/** 'Lease, as it is cheaper by ₹ 4,500' for a plus figure, 'Buy, …' for a minus one. */
export const cheaper = (advantage: number): string => `${advantage > 0 ? 'Lease' : 'Buy'}, as it is cheaper by ${rupees(Math.abs(Math.round(advantage)))}`;
/** Slips of a `cheaper` question: the wrong side, and wrong sums. The right words never appear twice. */
export function cheaperErrors(right: number, slips: readonly (readonly [value: number, mistake: string, why: string])[], key = 0) {
  const seen = new Set([cheaper(right)]);
  const all = [...slips, [-right, 'Named the wrong side.', 'Compare the two costs once more: the smaller one wins.'] as const];
  return all.flatMap(([v, m, w], i) => {
    const s = cheaper(v);
    if (seen.has(s)) return [];
    seen.add(s);
    return [err(s, m, w, i === key ? true : undefined)];
  });
}

export const END_RENT = 'Rents and instalments are paid at the end of each year. Tax is saved on the same day.';
export const OTHER = 'The firm has other profits, so every deduction saves tax.';
export const RUPEE = 'Use the factors given, and round every sum to the nearest rupee.';
/** True if one of the sums ends so close to half a rupee that rounding could go either way. */
export const onEdge = (...xs: readonly number[]): boolean => xs.some((x) => Math.abs(Math.abs(x % 1) - 0.5) < 0.02);
