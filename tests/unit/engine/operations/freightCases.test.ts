import { describe, expect, it } from 'vitest';
import { M, bestPlan, detour, improveAll, leastCostByRule, onlyBest, overPeriods, roomToRise, vogelByRule } from '@/engine/operations/freightCases';
import { costOf, leastCost, level, northWest, vogel, type Cell, type Freight } from '@/engine/operations/transport';
import { makeRng } from '@/generators/rng';
import { cheapest } from './transport.brute';
import { flowCost } from './transport.flow';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
function draw(seed: number, m = 3, n = 3): Freight {
  const rng = makeRng(`freight:${seed}`);
  for (;;) {
    const supply = Array.from({ length: m }, () => rng.step(10, 50, 5));
    const demand = Array.from({ length: n - 1 }, () => rng.step(10, 40, 5));
    const last = sum(supply) - sum(demand);
    if (last < 5) continue;
    return { cost: Array.from({ length: m }, () => Array.from({ length: n }, () => rng.int(2, 9))), supply, demand: [...demand, last] };
  }
}

describe('freight cases', () => {
  it('the flow of the tests agrees with trying every split', () => {
    for (let s = 1; s <= 60; s++) { const p = draw(s); expect(flowCost(p.cost, p.supply, p.demand)).toBe(cheapest(p.cost, p.supply, p.demand, 5)); }
  });

  it('settles equal penalties by the cheapest route, then by the larger load', () => {
    // Penalties: rows 3, 3, 1; columns 1, 0, 1. Rows A and B tie; B has the route at 2.
    const p: Freight = { cost: [[4, 7, 8], [5, 7, 2], [5, 9, 6]], supply: [20, 30, 25], demand: [35, 15, 25] };
    const v = vogelByRule(p);
    expect(v.steps[0]!.pick).toEqual({ side: 'col', line: 2, penalty: 4 });
    const q: Freight = { cost: [[4, 7, 8], [5, 8, 2], [6, 9, 4]], supply: [20, 30, 25], demand: [35, 15, 25] };
    // Rows 3, 3, 2; columns 1, 1, 2. The route B–R at 2 is cheaper than A–P at 4.
    expect(vogelByRule(q).order[0]).toEqual([1, 2]);
    expect(vogelByRule(q).settled).toBe(true);
    // Two routes at 2: the one that takes 40 goes first.
    const r: Freight = { cost: [[2, 6], [7, 2]], supply: [15, 45], demand: [20, 40] };
    expect(leastCostByRule(r).order[0]).toEqual([1, 1]);
  });

  it('agrees with the plain methods where nothing ties', () => {
    let n = 0;
    for (let s = 1; s <= 300; s++) {
      const p = draw(s, 3, 4);
      const [a, b] = [vogel(p), leastCost(p)];
      if (!a.tie) { n++; expect(vogelByRule(p).loads).toEqual(a.loads); expect(vogelByRule(p).settled).toBe(false); }
      if (!b.tie) expect(leastCostByRule(p).loads).toEqual(b.loads);
    }
    expect(n).toBeGreaterThan(20);
  });

  it('reaches the lowest cost from every start', () => {
    for (let s = 1; s <= 200; s++) {
      const p = draw(s, 3, 4);
      const low = flowCost(p.cost, p.supply, p.demand);
      expect(bestPlan(p)!.cost).toBe(low);
      for (const start of [northWest(p).loads, vogelByRule(p).loads]) { const all = improveAll(p, start)!; expect(costOf(p, all.at(-1)!)).toBe(low); }
    }
  });

  it('a cost can rise just so far, and one more unit costs row figure + column figure', () => {
    let seen = 0;
    for (let s = 1; s <= 400; s++) {
      const p = draw(s);
      const { loads, cost } = bestPlan(p)!;
      if (!onlyBest(p, loads)) continue;
      loads.forEach((row, r) => row.forEach((x, c) => {
        if (x === null) return;
        const cell: Cell = [r, c];
        const room = roomToRise(p, loads, cell);
        const dearer = (t: number): Freight => ({ ...p, cost: p.cost.map((k, i) => k.map((y, j) => (i === r && j === c ? y + t : y))) });
        const t = Number.isFinite(room) ? room : 50;
        const at = dearer(t);
        expect(flowCost(at.cost, at.supply, at.demand)).toBe(cost + t * x);
        if (Number.isFinite(room)) { const over = dearer(room + 1); expect(flowCost(over.cost, over.supply, over.demand)).toBeLessThan(cost + (room + 1) * x); seen++; }
        const more: Freight = { ...p, supply: p.supply.map((y, i) => y + (i === r ? 1 : 0)), demand: p.demand.map((y, j) => y + (j === c ? 1 : 0)) };
        expect(flowCost(more.cost, more.supply, more.demand)).toBe(cost + detour(p, loads, cell));
      }));
    }
    expect(seen).toBeGreaterThan(100);
  });

  it('several periods: holding is added, and nothing is made for the past', () => {
    const { p, lines } = overPeriods([{ want: 40, normal: 50, cost: 10, extra: 0, extraCost: 0 }, { want: 70, normal: 50, cost: 12, extra: 20, extraCost: 17 }], 3);
    expect(lines).toEqual([{ period: 0, overtime: false }, { period: 1, overtime: false }, { period: 1, overtime: true }]);
    expect(p.cost).toEqual([[10, 13], [M, 12], [M, 17]]);
    // Month 1 makes 50 and keeps 10; month 2 makes 50 and 10 in overtime.
    const q = level(p);
    expect(bestPlan(q)!.cost).toBe(40 * 10 + 10 * 13 + 50 * 12 + 10 * 17);
    expect(flowCost(q.cost, q.supply, q.demand)).toBe(1300);
  });
});
