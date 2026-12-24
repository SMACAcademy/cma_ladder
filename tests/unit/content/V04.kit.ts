/** Helpers for the tests of V04 to V06: signed figures, printed factors and small sums. */
import { expect } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { n } from './C01.suite';

export const rows = (q: Pick<McqQuestion, 'prompt'>, t = 0) => q.prompt.tables![t]!.rows;
export const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const inr = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
export const verdict = (x: number) => `${x > 0 ? 'Accept' : 'Reject'}, as NPV is ${inr(x)}`;
/** The printed factors for one rate, checked against the rate itself. */
export function factors(q: Pick<McqQuestion, 'prompt'>, rate: number): number[] {
  const t = q.prompt.tables!.find((x) => x.head.some((h) => h === `Factor at ${rate}%`))!;
  const col = t.head.indexOf(`Factor at ${rate}%`);
  return t.rows.map((r, i) => {
    const f = n(r[col]);
    expect(f).toBeCloseTo((1 + rate / 100) ** -(i + 1), 3);
    return f;
  });
}
export const r1 = (x: number) => Math.round(x * 1e6) / 1e6;
