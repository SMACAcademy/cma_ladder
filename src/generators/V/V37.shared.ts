/** V37 shared pieces: listed companies, signed gaps in points, signed plain figures, and rows of daily returns. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import { gap as signedGap, rate, readRate } from './V32.shared';

export * from './V32.shared';
export { PAISE, rate as money } from '../K/K16.shared';

/** '+0.32', '−0.32' */
export const signedNumber = (x: number, dp = 2): string => `${x < 0 ? '−' : '+'}${toDecimals(Math.abs(x), dp)}`;
/** The number behind '−3.5%', '+2 points' or '−0.32'. */
export const readSigned = (s: string | undefined): number => Number(((s ?? 'x').replace('−', '-').replace('+', '').match(/-?[\d.]+/) ?? ['NaN'])[0]);

/** 'Day −1', 'Day 0', 'Day +1' */
export const dayName = (d: number): string => `Day ${d === 0 ? '0' : d < 0 ? `−${-d}` : `+${d}`}`;
/** Returns of a share and of the market on each day around an event. */
export const daysTable = (days: readonly number[], share: readonly number[], market: readonly number[]): Table =>
  table(['Day', 'Share', 'Market'], days.map((d, i) => [dayName(d), rate(share[i] as number), rate(market[i] as number)]));
export const readDays = (q: Pick<McqQuestion, 'prompt'>): { day: number; share: number; market: number }[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ day: readSigned(r[0]), share: readRate(r[1]), market: readRate(r[2]) }));

export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
/** All texts differ. */
export const apart = (...xs: string[]): boolean => new Set(xs).size === xs.length;
/** 'rose by 3.2%', 'fell by 1%', 'did not change' */
export const moved = (x: number): string => (x === 0 ? 'did not change' : `${x > 0 ? 'rose' : 'fell'} by ${rate(Math.abs(x))}`);
export const MODEL = 'Abnormal return = actual return − the return that the market model gives for the day.';
/** '+0.4 points', '−2 points', and '0 points' without a sign. */
export const gap = (x: number): string => (x === 0 ? '0 points' : signedGap(x));
