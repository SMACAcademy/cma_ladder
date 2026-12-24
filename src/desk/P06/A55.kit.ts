/** Pieces shared by the written questions of A55 and A56: traders, one-column accounts and statements. */
import type { Table } from '@/content/types';
import type { Rng } from '@/generators/rng';
import { account, num, type Entry } from './kit';

const TRADERS = ['Arunodaya Traders', 'Kesari Stores', 'Narmada Traders', 'Sahyadri Stores', 'Tapti Traders', 'Indravati Stores', 'Malwa Traders', 'Kaveri Stores'] as const;
export const pickTrader = (rng: Rng): string => rng.pick(TRADERS);

/** The parts of a whole that a policy may cover: a small policy over the value of the goods. */
export const COVER = [[3, 5], [2, 3], [3, 4], [4, 5], [5, 8], [7, 10], [5, 6]] as const;

/** An account with one money column a side; lines of zero are left out. */
export const simple = (caption: string, debit: readonly Entry[], credit: readonly Entry[]): Table => account(caption, ['₹'], debit.filter((e) => e[1] !== 0), credit.filter((e) => e[1] !== 0));

/** A statement in one money column. A line in bold is a result; a negative figure is printed as a deduction. */
export const statement = (caption: string, lines: readonly (readonly [string, number])[]): Table => ({
  caption,
  head: ['Particulars', '₹'],
  rows: lines.map(([label, x]) => {
    const bold = label.startsWith('**');
    return [label, bold ? `**${num(x)}**` : x < 0 ? `(${num(-x)})` : num(x)];
  }),
});

/** '₹ 1,20,000' cut by the average clause, as a learner's own figures would give it. */
export const cut = (loss: number, value: number, insured: number): number => (insured >= value ? loss : (loss * insured) / value);

/** A share of the needed cover that leaves a policy in whole hundreds, or null when none does. */
export function policyFor(rng: Rng, needed: number): { insured: number; w: number } | null {
  const fits = COVER.filter(([p, w]) => Number.isInteger(needed) && (needed * p) % (w * 100) === 0);
  if (fits.length === 0) return null;
  const [p, w] = rng.pick(fits);
  return { insured: (needed * p) / w, w };
}

/** A saving between `lo` and `hi` that makes `total` less the saving divide by `w` in whole hundreds, or null. */
export function savingFor(rng: Rng, total: number, w: number, lo = 2000, hi = 14_000): number | null {
  const fits: number[] = [];
  for (let x = lo; x <= hi; x += 100) if ((total - x) % (w * 100) === 0) fits.push(x);
  return fits.length > 0 ? rng.pick(fits) : null;
}
