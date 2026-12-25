/** V33 shared pieces: tables of shares with beta and own variance, signed figures in sums, and names of portfolios. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import { rate, readRate } from '../F/F03.shared';

export { COUNT } from '../shared/objective';
export * from './V32.shared';

export const OWN_NOTE = 'Own variance is the variance of the part of the return that the index does not explain, in percent squared.';
export const APART = 'The own parts of the shares are not related to each other or to the market.';

export interface Line { ret?: number; beta: number; own?: number }
/** One line for each share, with the columns that are given. */
export const linesTable = (xs: readonly Line[], names: readonly string[] = ['A', 'B', 'C', 'D']): Table => {
  const [r, o] = [xs[0]?.ret !== undefined, xs[0]?.own !== undefined];
  return table(
    ['Share', ...(r ? ['Expected return'] : []), 'Beta', ...(o ? ['Own variance'] : [])],
    xs.map((x, i) => [names[i] as string, ...(r ? [rate(x.ret as number)] : []), String(x.beta), ...(o ? [String(x.own)] : [])]),
  );
};
/** A column of the first table by its heading, as numbers. */
export const columnOf = (q: Pick<McqQuestion, 'prompt'>, head: string): number[] => {
  const t = q.prompt.tables?.[0];
  const i = t?.head.indexOf(head) ?? -1;
  return (t?.rows ?? []).map((r) => readRate(r[i]));
};
/** ' + 1.2 × 3' or ' − 0.8 × 3', for a sum in print. */
export const term = (b: number, x: string): string => ` ${b < 0 ? '−' : '+'} ${Number(toDecimals(Math.abs(b), 4))} × ${x}`;
/** '+1.2' or '−0.8' */
export const sign = (x: number): string => `${x < 0 ? '−' : '+'}${Number(toDecimals(Math.abs(x), 4))}`;
