/** Shared by the written questions of N17: signed cells, printed columns, and six cases whose least-squares equation has whole numbers. */
import { at } from '@/generators/N/N17.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';

export { drawUntil, grab, guidePart, listPart, plainCheck, rupeeCheck, sevenPoints, type Part } from './N07.kit';
export { at, sg, total } from '@/generators/N/N17.shared';
export const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
/** 5 as '5', −5 as '−5'. */
export const signed = (n: number): string => (n < 0 ? `−${Math.abs(n).toLocaleString('en-IN')}` : n.toLocaleString('en-IN'));
export const column = (s: DeskSheet, col: number, t = 0): number[] => (s.prompt.tables?.[t]?.rows ?? []).map((r) => Number((r[col] ?? '').replace(/[₹,%*\s+]/g, '').replace('−', '-')));

/** Deviations of two causes from their averages, and what an equation leaves over. The third adds up to nil against both others. */
const PLANS: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
  [[1, -2, 3, -5, -2, 5], [-2, 2, 1, -1, 3, -3], [3, -1, -3, -2, 3, 0]],
  [[2, 1, 4, -5, -1, -1], [-2, 1, 0, 2, 1, -2], [1, -1, -1, -1, 3, -1]],
  [[1, 1, 4, -5, -3, 2], [1, -3, 0, 2, -1, 1], [1, -1, -2, -2, 2, 2]],
  [[2, 3, -4, 1, -3, 1], [-2, 3, -1, 1, 0, -1], [1, 0, 1, 1, -1, -2]],
  [[4, -2, -3, -3, 3, 1], [2, -2, 1, 3, -3, -1], [2, 2, 2, -3, -2, -1]],
  [[-1, 4, 0, -3, 3, -3], [-1, 1, 0, -2, 1, 1], [3, -3, 3, -3, 1, -1]],
  [[0, 1, 3, -4, 2, -2], [0, 2, -1, -2, 1, 0], [3, -3, -1, -2, 1, 2]],
  [[-5, -2, -2, 3, 2, 4], [1, -1, -2, 1, -2, 3], [2, -2, -2, 2, 2, -2]],
  [[-4, 2, 4, -1, 1, -2], [2, -3, 0, 0, 3, -2], [1, 3, -2, -1, 1, -2]],
  [[4, 3, -5, 2, 0, -4], [-2, 2, -1, 2, -1, 0], [1, 1, 3, 0, -3, -2]],
  [[-2, 4, 0, -3, 3, -2], [2, -2, -1, 2, 0, -1], [1, -3, 0, -3, 3, 2]],
  [[1, -2, 1, -1, -3, 4], [0, 3, -2, -1, -3, 3], [0, 1, 2, -1, -1, -1]],
  [[-2, -4, -1, 1, 1, 5], [3, 2, -1, -2, -2, 0], [2, -2, 0, 2, -1, -1]],
  [[3, 0, 0, -3, 4, -4], [1, 0, -2, -1, -1, 3], [3, 0, -2, 3, -2, -2]],
];
export interface SixCases { x1: number[]; x2: number[]; y: number[]; e: number[]; m1: number; m2: number; my: number }
/** Six cases of y = b0 + b1x1 + b2x2 + e, in a random order. */
export function sixCases(rng: Rng, b: readonly [number, number, number], m1: number, m2: number): SixCases {
  const [d1, d2, left] = rng.pick(PLANS);
  const turn = rng.pick([1, -1]);
  const order = rng.shuffle([0, 1, 2, 3, 4, 5]);
  const x1 = order.map((i) => m1 + at(d1, i));
  const x2 = order.map((i) => m2 + at(d2, i));
  const e = order.map((i) => turn * at(left, i));
  return { x1, x2, e, m1, m2, my: b[0] + b[1] * m1 + b[2] * m2, y: x1.map((x, i) => b[0] + b[1] * x + b[2] * at(x2, i) + at(e, i)) };
}
