/**
 * N01 shared pieces: goods and resources, shares written as limits, draws of programmes with mixed limits,
 * and plans in whole units. Limits are printed and read back with the helpers of T12.
 */
import { corners, type Limit, type Point } from '@/engine/operations/linear';
import type { Rng } from '../rng';
import { again, at, ge, le, whole } from '../T/T12.shared';
import { computedTextTemplate, figureTemplate } from '../C/costing.shared';

export { twoMarks } from '../C/C10.shared';
export { at, ge, le, limitText, limitsIn, modelText, pointText, samePoint, sumText, whole, wholeOnly, worthAt, worthText, worthsIn } from '../T/T12.shared';

/** Few draws have whole figures at every corner, so each attempt draws many times. */
export const figure = (p: Parameters<typeof figureTemplate>[0]) => figureTemplate({ ...p, build: again(150, p.build) });
export const worded = (p: Parameters<typeof computedTextTemplate>[0]) => computedTextTemplate({ ...p, build: again(150, p.build) });

export interface Pair {
  x: string;
  y: string;
  /** 'a pump' */
  oneX: string;
  oneY: string;
  hours: readonly [string, string];
}
const PAIRS: Pair[] = [
  { x: 'pumps', y: 'valves', oneX: 'a pump', oneY: 'a valve', hours: ['casting hours', 'fitting hours'] },
  { x: 'saris', y: 'shawls', oneX: 'a sari', oneY: 'a shawl', hours: ['loom hours', 'dyeing hours'] },
  { x: 'kettles', y: 'toasters', oneX: 'a kettle', oneY: 'a toaster', hours: ['pressing hours', 'wiring hours'] },
  { x: 'cots', y: 'cradles', oneX: 'a cot', oneY: 'a cradle', hours: ['joinery hours', 'varnishing hours'] },
  { x: 'helmets', y: 'gloves', oneX: 'a helmet', oneY: 'a pair of gloves', hours: ['moulding hours', 'stitching hours'] },
  { x: 'drums', y: 'flutes', oneX: 'a drum', oneY: 'a flute', hours: ['turning hours', 'tuning hours'] },
];
export const pickPair = (rng: Rng): Pair => rng.pick(PAIRS);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** '3x', 'x' */
export const term = (k: number, name: string): string => `${k === 1 ? '' : k}${name}`;
/** 'mx ≥ ny' in lowest terms */
export function pairLimit(m: number, sign: '≥' | '≤', n: number): string {
  const g = gcd(m, n);
  return `${term(m / g, 'x')} ${sign} ${term(n / g, 'y')}`;
}

/**
 * Two ceilings that cross at a corner with whole figures, and a promise that cuts this corner off. Every corner is whole.
 */
export function drawPromise(rng: Rng): { limits: [Limit, Limit, Limit]; points: Point[]; cut: Point } | null {
  for (let i = 0; i < 200; i++) {
    const [a1, b1, a2, b2] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
    if (a1 * b2 <= a2 * b1) continue;
    const cut: Point = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const [one, two] = [le(a1, b1, a1 * cut[0] + b1 * cut[1]), le(a2, b2, a2 * cut[0] + b2 * cut[1])];
    const onX = rng.bool();
    const third = onX ? ge(1, 0, cut[0] + rng.step(5, 20, 5)) : ge(0, 1, cut[1] + rng.step(5, 20, 5));
    const limits: [Limit, Limit, Limit] = [one, two, third];
    const points = corners(limits);
    if (points.length !== 3 || !points.every(([x, y]) => whole(x, y))) continue;
    return { limits, points, cut };
  }
  return null;
}

/** Every plan in whole units that keeps the limits; for small programmes only. */
export function wholePlans(limits: readonly Limit[], most: number): Point[] {
  const out: Point[] = [];
  for (let x = 0; x <= most; x++) for (let y = 0; y <= most; y++) if (limits.every((l) => (l.sense === '<=' ? l.a * x + l.b * y <= l.rhs : l.a * x + l.b * y >= l.rhs))) out.push([x, y]);
  return out;
}
/** All numbers of a printed row, in order. */
export const numbersIn = (cells: readonly string[]): number[] => cells.map((c) => Number(c.replace(/[₹%, ]/g, '')));
export const cellAt = (rows: readonly (readonly string[])[], r: number, c: number): number => at(numbersIn(at(rows, r).slice(1)), c);
