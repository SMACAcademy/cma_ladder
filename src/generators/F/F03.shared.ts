/** F03 shared pieces: signed rates, tables of states and years, and formats for a beta and for squared percents. */
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import { toDecimals, roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { figureTemplate as plainFigure, type OptionFormat } from './finance.shared';

export * from './finance.shared';

/** A figure that lies just half way between two printed values could be rounded either way, so such a draw is left out. */
const halfWay = (x: number, dp: number): boolean => Math.abs(((x * 10 ** dp) % 1) - 0.5) < 1e-6;
export const figureTemplate: typeof plainFigure = (h) =>
  plainFigure({
    ...h,
    build(rng) {
      const parts = h.build(rng);
      return parts === null || halfWay(parts.answer, h.format.dp) ? null : parts;
    },
  });

export const at = (xs: readonly number[], i: number): number => xs[i] as number;
export const add = (xs: readonly number[]): number => roundTo(xs.reduce((a, b) => a + b, 0), 9);
/** '12%', '−4.5%' */
export const rate = (x: number, dp = 2): string => `${x < 0 ? '−' : ''}${Number(toDecimals(Math.abs(x), dp))}%`;
/** '2.5 points': the size of the gap between two rates. A gap is never a percentage of either rate. */
export const points = (x: number, dp = 2): string => {
  const size = Number(toDecimals(Math.abs(x), dp));
  return `${size} ${size === 1 ? 'point' : 'points'}`;
};
/** '12', '(−4)' inside a sum */
export const bare = (x: number, dp = 4): string => (x < 0 ? `(−${Number(toDecimals(Math.abs(x), dp))})` : String(Number(toDecimals(x, dp))));
export const readRate = (s: string | undefined): number => Number((s ?? 'x').replace('−', '-').replace('%', ''));

/** A plain figure with up to two decimals: a covariance or a variance. */
export const SQUARED: OptionFormat = { dp: 1, text: (n) => toDecimals(n, 1), roundingNote: 'Returns are taken in percent, as 12 and not 0.12. Figures in the options are rounded to one decimal place.' };
export const RATIO: OptionFormat = { dp: 2, text: (n) => toDecimals(n, 2), roundingNote: 'Figures in the options are rounded to two decimal places.' };

export const CHANCES = [[0.2, 0.5, 0.3], [0.3, 0.5, 0.2], [0.25, 0.5, 0.25], [0.3, 0.4, 0.3], [0.1, 0.6, 0.3], [0.2, 0.6, 0.2], [0.4, 0.4, 0.2]] as const;
const STATES = [['Boom', 'Normal', 'Slump'], ['Good rains', 'Normal rains', 'Drought'], ['Rates fall', 'Rates hold', 'Rates rise'], ['High demand', 'Steady demand', 'Low demand']] as const;

/** Three states with their probabilities, and a column of returns for each security. */
export const statesTable = (rng: Rng, p: readonly number[], columns: readonly (readonly [string, readonly number[]])[]): Table => {
  const names = rng.pick(STATES);
  return table(['State', 'Probability', ...columns.map(([h]) => h)], p.map((x, i) => [names[i as 0], String(x), ...columns.map(([, r]) => rate(at(r, i)))]));
};
export const statesOf = (q: Pick<McqQuestion, 'prompt'>, column = 2): { p: number[]; r: number[] } => {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  return { p: rows.map((r) => Number(r[1])), r: rows.map((r) => readRate(r[column])) };
};
/** The cell beside a label, as a rate or a plain number. */
export const beside = (q: Pick<McqQuestion, 'prompt'>, label: string, col = 1): number =>
  readRate(q.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0] === label)?.[col]);

export const LETTERS = ['A', 'B', 'C', 'D'] as const;
