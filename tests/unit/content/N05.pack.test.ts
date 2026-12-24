import { describe, expect, it } from 'vitest';
import { MONTHS, OVERTIME, PROFIT, SHORT, TWIN, pack } from '@/content/N/N05.pack';
import { templates } from '@/generators/N/N05';
import { flowCost } from '../engine/operations/transport.flow';
import { packSuite } from './C01.suite';
import { add, change, price } from './N04.kit';

const _ = null;
/** The plan keeps all totals; its cost is returned. */
const worth = (p: { cost: readonly (readonly number[])[]; supply: readonly number[]; demand: readonly number[] }, x: (number | null)[][]) => {
  expect(x.map((r) => add(r.map((v) => v ?? 0)))).toEqual(p.supply);
  expect(p.demand.map((_d, j) => add(x.map((r) => r[j] ?? 0)))).toEqual(p.demand);
  return price(p.cost, x);
};
describe('N05 topic pack', () => {
  packSuite(pack, templates, 20);

  it('who goes short, and what the promise costs', () => {
    expect(worth(SHORT, [[40, _, 20], [_, 50, _], [_, _, 20]])).toBe(1110);
    expect(flowCost(SHORT.cost, SHORT.supply, SHORT.demand)).toBe(1110);
    const [a, b, d] = SHORT.cost as [number[], number[], number[]];
    expect(flowCost([a, b, [d[0]!, 9_999, 9_999]], SHORT.supply, SHORT.demand)).toBe(1190);
    expect(flowCost([a, b, [d[0]!, d[1]!, 9_999]], SHORT.supply, SHORT.demand)).toBe(1190);
  });

  it('making and overtime', () => {
    const make = [50, 62, 56, 64];
    const freight = [[5, 9, 14], [5, 9, 14], [12, 6, 4], [12, 6, 4]];
    expect(OVERTIME.cost).toEqual(make.map((m, i) => [...freight[i]!.map((f) => m + f), 0]));
    expect(worth(OVERTIME, [[50, 30, _, _], [_, 10, _, 20], [_, _, 60, _], [_, 20, _, _]])).toBe(10_230);
    expect(flowCost(OVERTIME.cost, OVERTIME.supply, OVERTIME.demand)).toBe(10_230);
    // No overtime at B: 20 fans at one rupee more.
    expect(flowCost([OVERTIME.cost[0]!, OVERTIME.cost[1]!, OVERTIME.cost[2]!], [80, 30, 60], [50, 60, 60])).toBe(10_250);
  });

  it('three months, and the plan that makes everything as late as possible', () => {
    const cost = MONTHS.cost.map((r) => [...r.map((k) => Math.min(k, 9_999)), 0]);
    const p = { cost, supply: MONTHS.supply, demand: [...MONTHS.demand, 10] };
    expect(MONTHS.cost.map((r) => r.filter((k) => k < 9_000))).toEqual([[40, 43, 46], [44, 47], [48]]);
    expect(worth(p, [[60, 40, _, _], [_, 70, 30, _], [_, _, 90, 10]])).toBe(12_930);
    expect(flowCost(p.cost, p.supply, p.demand)).toBe(12_930);
    expect(worth(p, [[60, 30, _, 10], [_, 80, 20, _], [_, _, 100, _]])).toBe(12_950);
  });

  it('highest profit, and two best plans', () => {
    const p = { cost: PROFIT, supply: [60, 50, 70], demand: [50, 60, 40, 30] };
    expect(worth(p, [[_, 40, 20, _], [_, 20, _, 30], [50, _, 20, _]])).toBe(4380);
    expect(42 * 180 - flowCost(PROFIT.map((r) => r.map((x) => 42 - x)), p.supply, p.demand)).toBe(4380);
    const one = [[30, 20, _], [_, 15, 25]];
    expect([worth(TWIN, one), worth(TWIN, [[15, 35, _], [15, _, 25]]), worth(TWIN, [[25, 25, _], [5, 10, 25]])]).toEqual([500, 500, 500]);
    expect(flowCost(TWIN.cost, TWIN.supply, TWIN.demand)).toBe(500);
    expect(change(TWIN.cost, one, [1, 0])).toMatchObject({ per: 0, most: 15 });
  });
});
