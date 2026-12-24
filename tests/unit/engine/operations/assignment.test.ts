import { describe, expect, it } from 'vitest';
import { allPlans, allRounds, best, cover, hungarian, improve, reduceCols, reduceRows, roundsOf, square, totalOf, type Costs } from '@/engine/operations/assignment';
import { makeRng } from '@/generators/rng';

describe('the assignment problem', () => {
  it('finds the rounds of a plan, and every round trip once', () => {
    expect(roundsOf([2, 3, 0, 1])).toEqual([[0, 2], [1, 3]]);
    expect(roundsOf([1, 2, 3, 0])).toEqual([[0, 1, 2, 3]]);
    // Five towns: 24 trips. The shortest are 74: 12 + 16 + 18 + 16 + 12 and 12 + 7 + 23 + 18 + 14.
    const t = [[null, 12, 24, 25, 15], [6, null, 16, 18, 7], [10, 11, null, 18, 12], [14, 17, 22, null, 16], [12, 13, 23, 25, null]];
    const all = allRounds(t);
    expect(new Set(all.map((x) => x.order.join('')))).toHaveProperty('size', 24);
    const low = Math.min(...all.map((x) => x.total));
    expect(low).toBe(74);
    expect(all.filter((x) => x.total === low).map((x) => x.order.join('')).sort()).toEqual(['01234', '01423']);
  });

  it('works a small table as by hand', () => {
    const t = [[9, 4, 7], [6, 5, 8], [3, 8, 6]];
    const rows = reduceRows(t);
    expect(rows).toEqual({ off: [4, 5, 3], table: [[5, 0, 3], [1, 0, 3], [0, 5, 3]] });
    const cols = reduceCols(rows.table);
    expect(cols).toEqual({ off: [0, 0, 3], table: [[5, 0, 0], [1, 0, 0], [0, 5, 0]] });
    expect(hungarian(t).covered).toHaveLength(1);
    // A–2, B–3, C–1: 4 + 8 + 3; A–3, B–2, C–1: 7 + 5 + 3.
    expect(best(t)).toEqual({ total: 15, plans: expect.arrayContaining([[1, 2, 0], [2, 1, 0]]) });
    expect(best(t).plans).toHaveLength(2);
  });

  it('improves a table: off without a line, on where two cross', () => {
    const t = [[0, 0, 0], [0, 4, 2], [0, 3, 5]];
    const lines = cover(t);
    expect(lines).toEqual({ rows: [0], cols: [0] });
    expect(improve(t, lines)).toEqual({ by: 2, table: [[2, 0, 0], [0, 2, 0], [0, 1, 3]] });
  });

  it('agrees with a list of all plans, also with barred pairs and tables that are not square', () => {
    const rng = makeRng('assignment');
    expect([1, 2, 3, 4, 5].map((n) => new Set(allPlans(n).map(String)).size)).toEqual([1, 2, 6, 24, 120]);
    for (let k = 0; k < 800; k++) {
      const [m, n] = [rng.int(2, 5), rng.int(2, 5)];
      const t: Costs = square(Array.from({ length: m }, () => Array.from({ length: n }, () => (rng.bool(0.08) ? null : rng.int(1, 25)))));
      const b = best(t);
      if (!Number.isFinite(b.total)) continue;
      const h = hungarian(t);
      expect(totalOf(t, h.plan)).toBe(b.total);
      for (const { table, lines } of h.covered) {
        expect(table.flat().every((x) => x === null || x >= 0)).toBe(true);
        expect(table.every((r, i) => r.every((x, c) => x !== 0 || lines.rows.includes(i) || lines.cols.includes(c)))).toBe(true);
      }
      // The zeros of the last table show every best plan.
      const last = h.covered.at(-1)!.table;
      expect(allPlans(t.length).filter((p) => p.every((c, r) => last[r]![c] === 0)).map(String).sort()).toEqual(b.plans.map(String).sort());
    }
  });
});
