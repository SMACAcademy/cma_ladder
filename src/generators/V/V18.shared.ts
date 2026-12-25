/** V18 shared pieces: listed companies, days of trading, closing prices that wander, and small formatters. */
import type { Table } from '@/content/types';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { dec } from './V17.shared';

export * from './V17.shared';
export { RUPEES } from '../shared/objective';

export const POINTS: OptionFormat = { dp: 1, text: (n) => dec(n, 1), roundingNote: 'Figures in the options are rounded to one decimal place.' };
/** 12,400 shares or 1,204 points, without a unit. */
export const PLAIN: OptionFormat = { dp: 0, text: (n) => n.toLocaleString('en-IN'), roundingNote: 'Figures in the options are rounded to the nearest whole number.' };

/** Closing prices that go up and down by up to `most`, with a drift. */
export function walk(rng: Rng, start: number, days: number, most: number, drift = 0): number[] {
  const out = [start];
  while (out.length < days) {
    const move = rng.int(-most, most) + drift;
    out.push((out[out.length - 1] as number) + (move === 0 ? 1 : move));
  }
  return out;
}
/** One line for each day. */
export const daysTable = (columns: readonly (readonly [head: string, cells: readonly (number | string)[]])[], first = 1, caption?: string): Table => ({
  ...(caption === undefined ? {} : { caption }),
  head: ['Day', ...columns.map(([h]) => h)],
  rows: (columns[0]?.[1] ?? []).map((_, i) => [String(first + i), ...columns.map(([, c]) => (typeof c[i] === 'number' ? (c[i] as number).toLocaleString('en-IN') : String(c[i])))]),
});
