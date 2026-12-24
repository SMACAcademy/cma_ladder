import { describe, expect, it } from 'vitest';
import { expectedTime, variance } from '@/engine/operations/pert';
import { apart, chanceAll, chanceBy, dateFor, extremes, pathRisks, zOf } from '@/engine/operations/pertRisk';

/** Area of the normal curve up to z by adding thin strips. */
const area = (z: number) => {
  const n = 20000;
  const w = (z + 8) / n;
  let a = 0;
  for (let i = 0; i < n; i++) a += Math.exp(-((-8 + (i + 0.5) * w) ** 2) / 2) * w;
  return a / Math.sqrt(2 * Math.PI);
};
const job = (id: string, optimistic: number, likely: number, pessimistic: number, after: string[] = []) => ({ id, optimistic, likely, pessimistic, after, time: (optimistic + 4 * likely + pessimistic) / 6 });

describe('PERT for decisions', () => {
  it('finds the chance of a date as strips of the curve add up, before and after the middle', () => {
    for (const [d, m, s] of [[54, 50, 4], [46, 50, 4], [50, 50, 3], [63, 60, 2], [41, 47, 5]] as const) expect(chanceBy(d, m, s)).toBeCloseTo(area((d - m) / s), 3);
    expect(zOf(57, 50, 6)).toBe(1.17);
    expect(() => zOf(5, 4, 0)).toThrow();
  });

  it('lists all paths, the longest first and the wider one first among equals', () => {
    const jobs = [job('A', 4, 7, 10), job('B', 1, 7, 13), job('C', 3, 6, 9, ['A']), job('D', 3, 6, 9, ['B']), job('E', 1, 2, 3)];
    const risks = pathRisks(jobs);
    expect(risks.map((r) => [r.path.join(''), r.mean, r.variance])).toEqual([['BD', 13, 5], ['AC', 13, 2], ['E', 2, 4 / 36]]);
    expect(apart(risks.map((r) => r.path))).toBe(true);
    expect(chanceAll(risks.slice(0, 2), 15)).toBeCloseTo(area(2 / Math.sqrt(5)) * area(2 / Math.sqrt(2)), 2);
    expect(() => chanceAll(pathRisks([job('A', 1, 2, 3), job('B', 1, 2, 3, ['A']), job('C', 1, 2, 3, ['A'])]), 5)).toThrow();
  });

  it('gives a date for a chance, and two extremes that lead back to the average and the spread', () => {
    expect(dateFor(1.645, 40, 2)).toBeCloseTo(43.29, 9);
    for (const [o, m, p] of [[4, 7, 16], [2, 8, 20], [5, 9, 13]] as const) {
      const e = { optimistic: o, likely: m, pessimistic: p };
      const back = extremes(m, expectedTime(e), Math.sqrt(variance(e)));
      expect(back.optimistic).toBeCloseTo(o, 9);
      expect(back.pessimistic).toBeCloseTo(p, 9);
    }
    expect(() => extremes(10, 5, 1)).toThrow();
  });
});
