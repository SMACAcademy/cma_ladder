/** Shared by the written questions on linear programmes (T12 and T13): limits in symbols, plain checkpoints, and a table of corners. */
import { toDecimals } from '@/engine/math/round';
import type { Table } from '@/content/types';
import type { Limit, Point } from '@/engine/operations/linear';
import type { Checkpoint } from '../types';
import { inr, num } from './kit';

export { grab, unitCheck } from '../P08/C22.kit';
export { at, ge, le, limitText, pointText, samePoint, sumText, whole, worthAt } from '@/generators/T/T12.shared';

export const plainCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 0): Checkpoint => ({
  id, label, unit: 'plain', value, tolerance, look, ...(fromOwn ? { fromOwn } : {}),
});

/** Rupees, exact to the rupee when the figure is small. */
export const rupeeCheck = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: value > 100 ? 1 : 0, look, ...(fromOwn ? { fromOwn } : {}),
});

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The corners with their worth, the best one in bold. */
export const cornerTable = (caption: string, heads: [string, string, string], [c, d]: Point, points: readonly Point[], best: Point): Table => ({
  caption,
  head: ['Corner', ...heads],
  rows: points.map((p, i) => {
    const row = [String.fromCharCode(65 + i), num(p[0]), num(p[1]), `${c} × ${num(p[0])} + ${d} × ${num(p[1])} = ${inr(c * p[0] + d * p[1])}`];
    return p[0] === best[0] && p[1] === best[1] ? row.map((v) => `**${v}**`) : row;
  }),
});

/** 'x = 0, y = 60 and x = 40, y = 0': the two ends of a line on the axes. */
export const endsText = (l: Limit): string => {
  const f = (n: number) => (Number.isInteger(n) ? num(n) : toDecimals(n, 1));
  return l.a === 0 ? `level at y = ${f(l.rhs / l.b)}` : l.b === 0 ? `upright at x = ${f(l.rhs / l.a)}` : `(0, ${f(l.rhs / l.b)}) and (${f(l.rhs / l.a)}, 0)`;
};
/** How the crossing of two lines is worked out. */
export function solveText(p: Limit, q: Limit, [x, y]: Point): string {
  if (q.b === 0 || q.a === 0) return solveText(q, p, [x, y]);
  if (p.b === 0) return `x = ${num(x)}, so ${q.b === 1 ? '' : q.b}y = ${num(q.rhs)} − ${num(q.a * x)} = ${num(q.b * y)} and y = ${num(y)}`;
  if (p.a === 0) return `y = ${num(y)}, so ${q.a === 1 ? '' : q.a}x = ${num(q.rhs)} − ${num(q.b * y)} = ${num(q.a * x)} and x = ${num(x)}`;
  // The smallest multipliers that make the figures before y equal.
  const gcd = (m: number, n: number): number => (n === 0 ? m : gcd(n, m % n));
  const g = gcd(p.b, q.b);
  const [m, n] = [q.b / g, p.b / g];
  const times = [m === 1 ? '' : `the first by ${m}`, n === 1 ? '' : `the second by ${n}`].filter(Boolean).join(' and ');
  const [k, l] = [p.a * m, q.a * n];
  const det = Math.abs(k - l);
  const [one, two] = [p.rhs * m, q.rhs * n];
  const [high, low] = k > l ? [one, two] : [two, one];
  return `${times ? `multiply ${times}, and subtract` : 'subtract one line from the other'}: ${det === 1 ? '' : det}x = ${num(high)} − ${num(low)} = ${num(high - low)}. So x = ${num(x)} and y = ${num(y)}`;
}
