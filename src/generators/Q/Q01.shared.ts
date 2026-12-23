/**
 * Shared pieces for the Q01 ratio and proportion templates: template metadata, the convention
 * sentences the questions state, people, and the
 * ratio helpers every generator and `verify` uses. The option builders and readers come from
 * `shared/objective`, so Q01 shows its options the same way as the other Paper 3 topics.
 */
import type { Difficulty } from '@/content/types';
import { textMcq, type McqBody } from '../shared/objective';
import type { Rng } from '../rng';

export { PEOPLE, TRADERS, capital, person, rupees, twoPeople } from './Q05.shared';
export {
  COUNT,
  PERCENT,
  RUPEES,
  answerText,
  cellsOf,
  count,
  err,
  near,
  numericMcq,
  readNumber,
  rowNumbers,
  rupeesIn,
  shows,
  textMcq,
  withRetries,
  type McqBody,
  type OptionFormat,
} from '../shared/objective';

export const TOPIC = 'Q01';

/** Static fields of a Q01 template: every question is a one-mark, four-option MCQ. */
export function mcqMeta(name: string, conceptId: string, difficulty: Difficulty, version = 1) {
  return { id: `${TOPIC}.${name}`, topicId: TOPIC, conceptId, kind: 'mcq' as const, difficulty, version, marks: 1 };
}

// ---------------------------------------------------------------- conventions

export const LOWEST = 'Ratios in the options are written in their lowest terms.';
export const IN_ORDER = 'The numbers are taken in the order given.';
export const WHOLE = 'The answer is a whole number.';

// ---------------------------------------------------------------- people

/** `n` different people, in a random order. */
export function people(rng: Rng, n: number, from: readonly string[]): string[] {
  return rng.shuffle(from).slice(0, n);
}

/** 'Meera', 'Meera and Arjun', 'Meera, Arjun and Farhan'. */
export function listing(xs: readonly string[]): string {
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1] ?? ''}`;
}

/** The names in a listing written by `listing`. */
export function unlist(s: string): string[] {
  return s
    .split(/, | and /)
    .map((x) => x.trim())
    .filter((x) => x !== '');
}

// ---------------------------------------------------------------- ratio helpers

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

/** The terms divided by their highest common factor. */
export function lowest(terms: readonly number[]): number[] {
  const g = terms.reduce((h, t) => gcd(h, t), 0);
  return g === 0 ? [...terms] : terms.map((t) => t / g);
}

/** Whole positive terms as a ratio in lowest terms, '3:4' or '2:3:5'. */
export function ratio(...terms: number[]): string {
  return lowest(terms).join(':');
}

/** True when the whole numbers have no common factor above 1. */
export const coprime = (...terms: number[]) => terms.reduce((h, t) => gcd(h, t), 0) === 1;

/** A whole number when `v` is one (allowing for floating-point noise), otherwise NaN, so the slip is dropped. */
export function whole(v: number): number {
  const r = Math.round(v);
  return Number.isFinite(v) && Math.abs(v - r) < 1e-9 ? r : NaN;
}

/** A ratio string only when every term is a positive whole number; otherwise '' (a value no option can take). */
export function ratioOrNone(...terms: number[]): string {
  return terms.every((t) => Number.isInteger(t) && t > 0) ? ratio(...terms) : '';
}

/** Every ratio written 'a:b' or 'a:b:c' in a text, as arrays of numbers, in order. */
export function ratiosIn(text: string): number[][] {
  return [...text.matchAll(/(?<![\d.])(\d+(?::\d+)+)(?!\d)/g)].map((m) => (m[1] ?? '').split(':').map(Number));
}

/** True when two ratios are equal term by term once both are in lowest terms. */
export function sameRatio(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  // Cross-multiplication against the first term, so no reduction is needed.
  const a0 = a[0] ?? 0;
  const b0 = b[0] ?? 0;
  return a.every((x, i) => x * b0 === (b[i] ?? NaN) * a0);
}

/** The answer option read as a ratio, or [] when it is not one. */
export function answerRatio(text: string): number[] {
  return /^\d+(?::\d+)+$/.test(text) ? text.split(':').map(Number) : [];
}

// ---------------------------------------------------------------- option formats

/**
 * A four-option question whose options are ratios (or other texts). Slips whose ratio cannot be
 * written in whole numbers come in as '' and are dropped first; null when the key slip is one of them.
 */
export function ratioMcq(rng: Rng, p: Parameters<typeof textMcq>[1]): McqBody | null {
  const key = p.errors.find((e) => e.key === true);
  if (key === undefined || key.value === '') return null;
  return textMcq(rng, { ...p, errors: p.errors.filter((e) => e.value !== '') });
}
