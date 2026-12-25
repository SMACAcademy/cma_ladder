/** V32 shared pieces: names of listed companies, signed gaps in points, and tables of shares with their betas. */
import { toDecimals } from '@/engine/math/round';
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { points, rate, readRate } from '../F/F03.shared';

export * from '../F/F03.shared';
export { keyed, tidy } from '../K/K16.shared';

const LISTED = ['Amaltas Ltd', 'Palash Ltd', 'Gulmohar Ltd', 'Kadamba Ltd', 'Sheesham Ltd', 'Champak Ltd', 'Parijat Ltd', 'Kachnar Ltd', 'Mahogany Ltd', 'Arjuna Ltd'] as const;
/** Names of trees, which say nothing of the trade. */
export const pickListed = (rng: Rng): string => rng.pick(LISTED);

/** '+2.5 points', '−1 point' */
export const gap = (x: number, dp = 2): string => `${x < 0 ? '−' : '+'}${points(x, dp)}`;
/** '3.20 points' */
export const POINTS: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)} points`, roundingNote: 'Figures in the options are rounded to two decimal places.' };

/** Name, beta and expected return of each share. */
export const sharesTable = (betas: readonly number[], returns: readonly number[], names: readonly string[] = ['A', 'B', 'C', 'D']): Table =>
  table(['Share', 'Beta', 'Expected return'], betas.map((b, i) => [names[i] as string, String(b), rate(returns[i] as number)]));
export const readShares = (q: Pick<McqQuestion, 'prompt'>): { beta: number; ret: number }[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ beta: Number(r[1]), ret: readRate(r[2]) }));

/** Printed with one decimal at most. */
export const neat = (...xs: number[]): boolean => xs.every((x) => Math.abs(x * 10 - Math.round(x * 10)) < 1e-7);
export const FAIR = 'Fairly priced means: the expected return is just what the capital asset pricing model requires.';
