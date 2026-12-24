import { describe, expect, it } from 'vitest';
import { bestPlan } from '@/engine/operations/linear';
import { dualOf, entering, firstTable, hasEqualPlans, indexRow, leaving, plan, rangeOf, ratios, shadowPrices, solve, total, turn, type Programme } from '@/engine/operations/simplex';
import { makeRng } from '@/generators/rng';

const s = (xs: { toString(): string }[]) => xs.map(String).join(' ');
const P: Programme = { worth: [50, 40], limits: [{ takes: [2, 1], rhs: 100 }, { takes: [1, 2], rhs: 110 }] };

describe('simplex tables', () => {
  it('two products, two limits, worked by hand', () => {
    const one = firstTable(P);
    expect(s(indexRow(one))).toBe('-50 -40 0 0');
    expect(entering(one)).toEqual({ col: 0, tie: false });
    expect(s(ratios(one, 0) as never)).toBe('50 110');
    expect(leaving(one, 0)).toEqual({ row: 0, tie: false });
    const two = turn(one, 0, 0);
    expect(two.rows.map(s)).toEqual(['1 1/2 1/2 0', '0 3/2 -1/2 1']);
    expect(s(two.rhs)).toBe('50 60');
    expect(s(indexRow(two))).toBe('0 -15 25 0');
    const { tables, outcome } = solve(P);
    expect([outcome, tables.length]).toEqual(['best', 3]);
    const last = tables[2]!;
    expect(s(plan(last))).toBe('30 40 0 0');
    expect(String(total(last))).toBe('3100');
    expect(s(shadowPrices(last))).toBe('20 10');
    expect(hasEqualPlans(last)).toBe(false);
    // Carving may go from 55 to 220 hours before one of the two products falls out of the plan.
    const { up, down } = rangeOf(last, 0);
    expect([String(up), String(down)]).toEqual(['120', '45']);
  });

  it('agrees with the corners of the graph and with the dual over many draws', () => {
    const rng = makeRng('simplex');
    for (let i = 0; i < 400; i++) {
      const p: Programme = {
        worth: [rng.int(1, 20), rng.int(1, 20)],
        limits: Array.from({ length: 3 }, () => ({ takes: [rng.int(1, 6), rng.int(1, 6)], rhs: rng.int(5, 90) })),
      };
      const last = solve(p).tables.at(-1)!;
      const g = bestPlan(p.limits.map((l) => ({ a: l.takes[0]!, b: l.takes[1]!, sense: '<=', rhs: l.rhs })), [p.worth[0]!, p.worth[1]!], 'max');
      expect(total(last).toNumber()).toBeCloseTo(g.value, 6);
      const y = shadowPrices(last).map((f) => f.toNumber());
      const d = dualOf(p);
      expect(d.cost.reduce((t, c, k) => t + c * y[k]!, 0)).toBeCloseTo(g.value, 6);
      for (const n of d.needs) expect(n.takes.reduce((t, c, k) => t + c * y[k]!, 0)).toBeGreaterThanOrEqual(n.rhs - 1e-9);
    }
  });

  it('knows a plan without end and equal plans', () => {
    expect(solve({ worth: [3, 2], limits: [{ takes: [1, -1], rhs: 10 }] }).outcome).toBe('endless');
    expect(hasEqualPlans(solve({ worth: [2, 2], limits: [{ takes: [1, 1], rhs: 10 }, { takes: [1, 0], rhs: 6 }] }).tables.at(-1)!)).toBe(true);
  });
});
