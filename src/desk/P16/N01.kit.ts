/** Shared by the written questions of N01: corners in a table, signed totals, and an independent search over all crossings. */
import type { Limit, Point } from '@/engine/operations/linear';
import type { Table } from '@/content/types';
import type { DeskSheet } from '../types';
import { inr, num } from './kit';

export { cap, endsText, plainCheck, rupeeCheck, solveText, unitCheck } from '../P09/T12.kit';
export { grab } from '../P08/C22.kit';
export { drawUntil } from './N07.kit';
export { at, ge, le, limitText, pairLimit, pointText, samePoint, sumText, term, whole, worthAt } from '@/generators/N/N01.shared';

/** The corners with their worth, the best ones in bold. */
export const cornerTable = (caption: string, heads: [string, string, string], [c, d]: Point, points: readonly Point[], ...best: Point[]): Table => ({
  caption,
  head: ['Corner', ...heads],
  rows: points.map(([x, y], i) => {
    const row = [String.fromCharCode(65 + i), num(x), num(y), `${num(c)} × ${num(x)} + ${num(d)} × ${num(y)} = ${inr(c * x + d * y)}`];
    return best.some((p) => p[0] === x && p[1] === y) ? row.map((v) => `**${v}**`) : row;
  }),
});
/** A printed row of figures: 'Row name', 12, 30 … */
export const rowOf = (s: DeskSheet, r: number, t = 0): number[] => (s.prompt.tables?.[t]?.rows[r] ?? []).slice(1).map((v) => Number(v.replace(/[₹%, ]/g, '')));

/** The best plan over all crossings of two lines, worked without the solver of the unit. */
export function search(limits: readonly Limit[], [c, d]: Point, aim: 'max' | 'min'): { at: Point; value: number } {
  const lines: Limit[] = [...limits, { a: 1, b: 0, sense: '>=', rhs: 0 }, { a: 0, b: 1, sense: '>=', rhs: 0 }];
  let best: { at: Point; value: number } = { at: [NaN, NaN], value: aim === 'max' ? -Infinity : Infinity };
  for (const p of lines) for (const q of lines) {
    const det = p.a * q.b - q.a * p.b;
    if (det === 0) continue;
    const [x, y] = [(p.rhs * q.b - q.rhs * p.b) / det, (p.a * q.rhs - q.a * p.rhs) / det];
    const ok = lines.every((l) => { const gap = l.a * x + l.b * y - l.rhs; return l.sense === '<=' ? gap <= 1e-6 : l.sense === '>=' ? gap >= -1e-6 : Math.abs(gap) <= 1e-6; });
    const value = c * x + d * y;
    if (ok && (aim === 'max' ? value > best.value + 1e-6 : value < best.value - 1e-6)) best = { at: [x + 0, y + 0], value };
  }
  return best;
}
export const round = (n: number): number => Math.round(n * 1e6) / 1e6;
