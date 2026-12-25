import { describe, expect, it } from 'vitest';
import { balanced, chances, costOf, leastCost, level, loop, northWest, optimise, potentials, shift, tieUp, used, vogel, type Freight } from '@/engine/operations/transport';
import { makeRng } from '@/generators/rng';
import { cheapest } from './transport.brute';

const P: Freight = {
  cost: [[8, 5, 6], [15, 10, 12], [3, 9, 10]],
  supply: [120, 80, 80],
  demand: [150, 80, 50],
};

describe('transport plans', () => {
  it('three first plans, worked by hand', () => {
    expect(northWest(P).loads).toEqual([[120, null, null], [30, 50, null], [null, 30, 50]]);
    expect(costOf(P, northWest(P).loads)).toBe(960 + 450 + 500 + 270 + 500);
    // Cheapest first: C1 at 3 (80), A2 at 5 (80), A3 at 6 (40), then B3 at 12 (10), B1 at 15 (70).
    const l = leastCost(P);
    expect(l.loads).toEqual([[null, 80, 40], [70, null, 10], [80, null, null]]);
    expect(costOf(P, l.loads)).toBe(400 + 240 + 1050 + 120 + 240);
    // Differences: rows 1, 2, 6; columns 5, 4, 4. Row C first.
    const v = vogel(P);
    expect(v.steps[0]).toMatchObject({ rows: [{ penalty: 1 }, { penalty: 2 }, { penalty: 6 }], cols: [{ penalty: 5 }, { penalty: 4 }, { penalty: 4 }], pick: { side: 'row', line: 2 }, cell: [2, 0] });
    expect(v.loads).toEqual([[70, null, 50], [null, 80, null], [80, null, null]]);
    expect(v.degenerate).toBe(true);
  });

  it('row and column figures, a loop and a shift, by hand', () => {
    const l = leastCost(P).loads;
    // u = 0, 6, −6 and v = 9, 5, 6.
    expect(potentials(P, l)).toEqual({ u: [0, 6, -6], v: [9, 5, 6] });
    expect(chances(P, l)).toEqual([[-1, null, null], [null, -1, null], [null, 10, 10]]);
    expect(loop(l, [0, 0])).toEqual([[0, 0], [0, 2], [1, 2], [1, 0]]);
    const s = shift(l, [0, 0])!;
    expect([s.moved, costOf(P, s.loads)]).toEqual([40, 2050 - 40]);
  });

  it('finds the lowest cost of every small problem', () => {
    const rng = makeRng('transport');
    let runs = 0;
    for (let i = 0; i < 600; i++) {
      const [m, n] = [rng.int(2, 3), rng.int(2, 4)];
      const p = level({
        cost: Array.from({ length: m }, () => Array.from({ length: n }, () => rng.int(1, 20))),
        supply: Array.from({ length: m }, () => rng.int(1, 9)),
        demand: Array.from({ length: n }, () => rng.int(1, 9)),
      });
      expect(balanced(p)).toBe(true);
      for (const start of [northWest(p), leastCost(p), vogel(p)]) {
        const { loads, put } = tieUp(p, start.loads);
        expect(put.length > 0).toBe(start.degenerate);
        expect(used(loads)).toHaveLength(p.supply.length + p.demand.length - 1);
        expect(costOf(p, loads)).toBe(costOf(p, start.loads));
        const best = optimise(p, loads).at(-1)!;
        expect(costOf(p, best)).toBe(cheapest(p.cost, p.supply, p.demand));
        runs += 1;
      }
    }
    expect(runs).toBeGreaterThan(500);
  });
});
