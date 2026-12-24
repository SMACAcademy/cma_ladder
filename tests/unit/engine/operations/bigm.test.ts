import { describe, expect, it } from 'vitest';
import { below, bigIndex, bigTotal, firstBigTable, nextTurn, solveBigM, valueOf, type Need } from '@/engine/operations/bigm';
import { bestPlan } from '@/engine/operations/linear';
import { frac } from '@/engine/operations/simplex';
import { makeRng } from '@/generators/rng';

describe('the big M method', () => {
  it('sets up slack, surplus and artificial variables by the sign of the limit', () => {
    const t = firstBigTable([5, 7], [{ takes: [1, 2], sense: '>=', rhs: 8 }, { takes: [3, 1], sense: '=', rhs: 9 }, { takes: [1, 1], sense: '<=', rhs: 20 }]);
    expect(t.names).toEqual(['x₁', 'x₂', 's₁', 's₃', 'A₁', 'A₂']);
    expect(t.basis.map((b) => t.names[b])).toEqual(['A₁', 'A₂', 's₃']);
    expect(t.rows.map((r) => r.join(' '))).toEqual(['1 2 -1 0 1 0', '3 1 0 0 0 1', '1 1 0 1 0 0']);
    // Column x₁: −M × 1 − M × 3 + 0 × 1, less −5.
    expect(bigIndex(t).slice(0, 2).map((w) => `${w.m} ${w.k}`)).toEqual(['-4 5', '-3 7']);
  });

  it('compares the M first', () => {
    const w = (m: number, k: number) => ({ m: frac(m), k: frac(k) });
    expect(below(w(-4, 900), w(-3, 1))).toBe(true);
    expect(below(w(-3, 1), w(-3, 2))).toBe(true);
    expect(below(w(0, 0), w(0, 0))).toBe(false);
  });

  it('agrees with the corners of the graph over many draws, also when no plan exists', () => {
    const rng = makeRng('big-m');
    let none = 0;
    for (let i = 0; i < 500; i++) {
      const cost = [rng.int(1, 20), rng.int(1, 20)] as const;
      const needs: Need[] = Array.from({ length: 3 }, () => ({ takes: [rng.int(1, 6), rng.int(1, 6)], sense: rng.pick(['>=', '<=', '='] as const), rhs: rng.int(5, 90) }));
      const g = bestPlan(needs.map((l) => ({ a: l.takes[0]!, b: l.takes[1]!, sense: l.sense, rhs: l.rhs })), [cost[0], cost[1]], 'min');
      const run = solveBigM(cost, needs);
      const last = run.tables.at(-1)!;
      expect(run.feasible).toBe(g.status !== 'none');
      if (!run.feasible) { none += 1; continue; }
      expect(-bigTotal(last).k.toNumber()).toBeCloseTo(g.value, 6);
      expect(cost[0] * valueOf(last, 'x₁').toNumber() + cost[1] * valueOf(last, 'x₂').toNumber()).toBeCloseTo(g.value, 6);
      expect(nextTurn(last)).toBeNull();
    }
    expect(none).toBeGreaterThan(50);
    expect(none).toBeLessThan(450);
  });
});
