/** V16 shared pieces: lenders with a pool of loans, sums in crores of rupees, and tables of classes. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import type { Rng } from '../rng';
import { readNumber, table, type OptionFormat } from './V13.shared';

export * from './V13.shared';

export interface Lender {
  lender: string;
  /** 'car loans' */
  loans: string;
}
export const LENDERS: readonly Lender[] = [
  { lender: 'Saffron Vehicle Finance', loans: 'car loans' },
  { lender: 'Lotus Tractor Credit', loans: 'tractor loans' },
  { lender: 'Banyan Home Finance', loans: 'home loans' },
  { lender: 'Peepal Education Finance', loans: 'education loans' },
  { lender: 'Heron Equipment Credit', loans: 'loans on machines' },
  { lender: 'Mayura Bank', loans: 'two-wheeler loans' },
  { lender: 'Tamarind Truck Finance', loans: 'truck loans' },
];
export const pickLender = (rng: Rng): Lender => rng.pick(LENDERS);

/** '₹ 12.50 crore' */
export const cr = (n: number): string => `₹ ${toDecimals(n, 2)} crore`;
export const CRORE: OptionFormat = { dp: 2, text: cr, roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
/** All sums in crores in a text. */
export const croresIn = (s: string): number[] => [...s.matchAll(/₹ (\d+(?:\.\d+)?) crore/g)].map((m) => Number(m[1]));

/** Two columns: a layer or line, and its size in crores. */
export const crores = (rows: readonly (readonly [string, number])[], head: [string, string] = ['Class', 'Size (₹ crore)']): Table => table(head, rows.map(([l, v]) => [l, toDecimals(v, 2)]));
export const lineOf = (q: Pick<McqQuestion, 'prompt'>, start: string, col = 1): number => readNumber(q.prompt.tables?.flatMap((t) => t.rows).find((r) => (r[0] ?? '').startsWith(start))?.[col]);

export const RBI_BANKS = 'Work with the RBI’s rules for banks that are in force in December 2026.';
export const FIRST = 'Losses hit class C first, then class B, then class A.';
