/**
 * Shared pieces for the Q28 skewness templates: signed option formats, the sentences that name the
 * coefficient a question wants, scenes with believable figures, and readers for `verify`.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import { answerText, asShown, count, type FigureFormat } from '../shared/objective';

export { PEOPLE, TOWNS, person } from './Q05.shared';
export * from '../shared/objective';

export const TOPIC = 'Q28';

export function mcqMeta(name: string, conceptId: string, difficulty: Difficulty) {
  return { id: `${TOPIC}.${name}`, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: 1 };
}

// ---------------------------------------------------------------- conventions

export const WITH_MODE = 'Use Karl Pearson’s coefficient of skewness based on the mode.';
export const WITH_MEDIAN = 'The mode is ill defined, so use Karl Pearson’s coefficient of skewness based on the median.';
export const BOWLEY = 'Use Bowley’s coefficient of skewness, based on the quartiles.';
export const DP2 = 'Give the coefficient correct to two decimal places.';
export const SD_N = 'The standard deviation divides by n, the number of observations.';

// ---------------------------------------------------------------- formats

const minus = (s: string) => s.replace('-', '−');
/** −0.45 with a true minus sign. */
export const signed = (n: number, dp = 2) => minus(toDecimals(roundTo(n, dp) + 0, dp));
/** A coefficient of skewness, to two decimals. */
export const COEFFICIENT: FigureFormat = { dp: 2, text: (n) => signed(n), signed: true, roundingNote: DP2 };
/** Up to two decimals, without closing zeros, with a true minus sign and Indian digit grouping. */
export const plain = (n: number) => minus(String(roundTo(n, 2) + 0)).replace(/^(−?)(\d+)/, (_m, sign: string, whole: string) => `${sign}${count(Number(whole))}`);
/** `from − n`, with a bracket round n only when n is negative: '66 − 3', '66 − (−3)'. */
export const less = (from: number, n: number) => `${plain(from)} − ${n < 0 ? `(${plain(n)})` : plain(n)}`;

/** True when the answer option shows `value`, sign included. */
export function showsSigned(q: McqQuestion, value: number): boolean {
  const text = answerText(q);
  const dp = (/\.(\d+)/.exec(text)?.[1] ?? '').length;
  return Number.isFinite(value) && Math.abs(signedNumber(text) - asShown(value, dp)) < 1e-9;
}
/** First number in a string, with its sign. */
export const signedNumber = (s: string) => Number((/[−-]?\d[\d,]*(?:\.\d+)?/.exec(s.replace('₹ ', ''))?.[0] ?? 'NaN').replace('−', '-').replace(/,/g, ''));

// ---------------------------------------------------------------- scenes

export interface Scene {
  about: string;
  lo: number;
  hi: number;
  /** Standard deviations that suit the scene. */
  sds: number[];
  show(n: number): string;
}
const small = (unit: string) => (n: number) => `${plain(n)} ${plain(n) === '1' && unit !== 'kg' ? unit.slice(0, -1) : unit}`;
export const SCENES: Scene[] = [
  { about: 'the marks of a class in Statistics', lo: 48, hi: 66, sds: [6, 8, 9, 10, 12], show: small('marks') },
  { about: 'the ages of the workers in a packing unit', lo: 32, hi: 44, sds: [5, 6, 8, 9], show: small('years') },
  { about: 'the weights of parcels at a courier counter', lo: 24, hi: 50, sds: [4, 5, 6, 8], show: small('kg') },
  { about: 'the delivery times of a sweet shop', lo: 30, hi: 60, sds: [5, 6, 8, 10, 12], show: small('minutes') },
  { about: 'the daily wages at a building site', lo: 550, hi: 900, sds: [40, 50, 60, 75, 80, 90], show: (n) => `₹ ${Number.isInteger(n) ? count(n) : toDecimals(n, 2)}` },
  { about: 'the daily sales of a tea stall', lo: 1400, hi: 2600, sds: [120, 150, 180, 200, 240], show: (n) => `₹ ${Number.isInteger(n) ? count(n) : toDecimals(n, 2)}` },
];

/** A whole-number figure in the scene's unit, for questions that ask for an average or a spread. */
export function wholeIn(s: Scene): FigureFormat {
  return { dp: 0, text: (n) => s.show(n), signed: false, roundingNote: 'Figures in the options are rounded to the nearest whole number.' };
}

/** A coefficient from −0.9 to 0.9 in steps of 0.05, never near zero. */
export function coefficient(rng: Rng, lo = 4, hi = 18): number {
  return ((rng.bool() ? 1 : -1) * rng.int(lo, hi)) / 20;
}

// ---------------------------------------------------------------- readers

/** The figure that follows `label` in the question's text: 'median is 45 marks' gives 45. */
export function after(q: McqQuestion, label: string): number {
  const i = q.prompt.text.indexOf(label);
  return i === -1 ? NaN : signedNumber(q.prompt.text.slice(i + label.length));
}
