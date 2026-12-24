/**
 * Shared pieces for the Q29 time series templates: option formats, the sentences that fix where a
 * moving average is placed, the series the questions use, and readers for `verify`.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/money';
import type { Rng } from '../rng';
import { answerText, asShown, type FigureFormat } from '../shared/objective';

export { TOWNS, person } from './Q05.shared';
export * from '../shared/objective';

export const TOPIC = 'Q29';

export function mcqMeta(name: string, conceptId: string, difficulty: Difficulty) {
  return { id: `${TOPIC}.${name}`, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version: 1, marks: 1 };
}

// ---------------------------------------------------------------- conventions

export const MIDDLE = 'A moving average is placed against the middle of the period it covers.';
export const CENTRED = 'A centred moving average is the mean of two neighbouring moving averages, placed against the year between them.';
export const DP2 = 'Give the answer correct to two decimal places.';
export const ADDITIVE = 'Use the additive model.';
export const MULTIPLICATIVE = 'Use the multiplicative model, with S, C and I as percentages.';

// ---------------------------------------------------------------- formats

const minus = (s: string) => s.replace('-', '−');
/** Up to two decimals, without closing zeros, with a true minus sign. */
export const plain = (n: number) => minus(String(roundTo(n, 2) + 0));
/** A deviation with its sign: +12, −5. */
export const deviation = (n: number) => (n > 0 ? `+${plain(n)}` : plain(n));

/** A figure to `dp` decimals; the true minus sign is used when a value may be negative. */
export function figure(dp: 0 | 1 | 2, signed = false): FigureFormat {
  const places = ['the nearest whole number', 'one decimal place', 'two decimal places'][dp] as string;
  return { dp, text: (n) => minus(toDecimals(roundTo(n, dp) + 0, dp)), signed, roundingNote: dp === 2 ? DP2 : `Figures in the options are rounded to ${places}.` };
}

// ---------------------------------------------------------------- series

/** What a yearly table shows, with believable figures. */
export const SERIES: { head: string; lo: number; hi: number; jump: number }[] = [
  { head: 'Sales (₹ lakh)', lo: 30, hi: 60, jump: 9 },
  { head: 'Production (’000 tonnes)', lo: 20, hi: 50, jump: 8 },
  { head: 'New members', lo: 60, hi: 120, jump: 16 },
  { head: 'Exports (₹ crore)', lo: 40, hi: 90, jump: 12 },
  { head: 'Vehicles serviced (’00)', lo: 24, hi: 48, jump: 8 },
  { head: 'Milk handled (’000 litres)', lo: 50, hi: 95, jump: 10 },
];

/** Whole figures that wander around a slow rise. */
export function wander(rng: Rng, s: (typeof SERIES)[number], n: number): number[] {
  const start = rng.int(s.lo, s.hi);
  return Array.from({ length: n }, (_, i) => start + i + rng.int(-s.jump, s.jump));
}

export const firstYear = (rng: Rng) => rng.int(2008, 2016);
export const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const meanOf = (xs: number[]) => total(xs) / xs.length;

// ---------------------------------------------------------------- readers

/** First number in a string, with its sign: '+12', '−5.25', '98%'. */
export const signedNumber = (s: string) => Number((/[−-]?\d[\d,]*(?:\.\d+)?/.exec(s)?.[0] ?? 'NaN').replace('−', '-').replace(/,/g, ''));

export function showsSigned(q: McqQuestion, value: number): boolean {
  const text = answerText(q);
  const dp = (/\.(\d+)/.exec(text)?.[1] ?? '').length;
  return Number.isFinite(value) && Math.abs(signedNumber(text) - asShown(value, dp)) < 1e-9;
}

/** The figure that follows `label` in the question's text. */
export function after(q: McqQuestion, label: string): number {
  const i = q.prompt.text.indexOf(label);
  return i === -1 ? NaN : signedNumber(q.prompt.text.slice(i + label.length));
}

/** The yearly table as a map from year to figure (NaN for a missing one). */
export function seriesOf(q: McqQuestion): Map<number, number> {
  return new Map((q.prompt.tables?.[0]?.rows ?? []).map((r) => [Number(r[0]), Number(r[1])]));
}
/** The year asked for: the last four-digit year in the text. */
export const yearAsked = (q: McqQuestion) => Number(q.prompt.text.match(/\b20\d\d\b/g)?.at(-1));
/** Figures from `from` to `to`, both included. */
export const span = (m: Map<number, number>, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => m.get(from + i) ?? NaN);
