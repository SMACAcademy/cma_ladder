import { describe, expect, it } from 'vitest';
import { DEMO, MOVE, PLANS, STARTS, pack } from '@/content/N/N04.pack';
import { templates } from '@/generators/N/N04';
import { flowCost } from '../engine/operations/transport.flow';
import { packSuite } from './C01.suite';
import { add, change, cheap, corner, corners, empties, firstPlan, penal, price } from './N04.kit';

const { cost, supply, demand } = DEMO;
describe('N04 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the three starts and the best plan of the lesson', () => {
    const own = [corner, cheap, penal].map((r) => firstPlan(cost, supply, demand, r));
    expect(own.map((p) => p.cost)).toEqual([1400, 1200, 1060]);
    expect(own.map((p) => p.x)).toEqual([STARTS.corner.loads, STARTS.least.loads, STARTS.vogel.loads]);
    expect(STARTS.vogel.loads).toEqual([[50, null, 20], [null, null, 50], [null, 60, 10]]);
    expect(STARTS.least.loads).toEqual([[10, 60, null], [null, null, 50], [40, null, 30]]);
    expect(STARTS.vogel.settled || STARTS.least.open).toBe(false);
    expect(PLANS).toHaveLength(2);
    expect(PLANS[1]).toEqual([[50, 20, null], [null, null, 50], [null, 40, 30]]);
    expect(flowCost(cost, supply, demand)).toBe(1000);
    expect([1400, 1200, 1060].map((z) => (z - 1000) / 10)).toEqual([40, 20, 6]);
  });

  it('tests, loop and figures of the lesson', () => {
    const [v, b] = [STARTS.vogel.loads, PLANS[1]!];
    expect(empties(v).map((c) => change(cost, v, c).per)).toEqual([-3, 6, 10, 8]);
    expect(empties(b).map((c) => change(cost, b, c).per)).toEqual([3, 3, 10, 5]);
    expect(corners(v, [0, 1]).map(String).sort()).toEqual(MOVE.path.map(String).sort());
    expect(MOVE.moved).toBe(20);
    const [u, w] = [[0, 0, 1], [5, 2, 7]];
    b.forEach((r, i) => r.forEach((x, j) => { if (x !== null) expect(u[i]! + w[j]!).toBe(cost[i]![j]); }));
    expect(add(u.map((x, i) => x * supply[i]!)) + add(w.map((x, j) => x * demand[j]!))).toBe(1000);
  });

  it('order, wish and dearer rate of the lesson', () => {
    expect(flowCost(cost, [80, 50, 70], [50, 60, 90]) - 1000).toBe(70);
    // Ten crates forced onto A–R.
    expect(10 * 10 + flowCost(cost, [60, 50, 70], [50, 60, 70]) - 1000).toBe(30);
    const dearer = (t: number) => cost.map((r, i) => r.map((k, j) => (i === 2 && j === 1 ? k + t : k)));
    expect(flowCost(dearer(3), supply, demand)).toBe(price(dearer(3), PLANS[1]!));
    expect(flowCost(dearer(4), supply, demand)).toBeLessThan(price(dearer(4), PLANS[1]!));
    const off = empties(PLANS[1]!).filter((c) => change(cost, PLANS[1]!, c).path.some(([i, j], z) => z % 2 === 1 && i === 2 && j === 1)).map((c) => change(cost, PLANS[1]!, c).per);
    expect(off).toEqual([3, 10, 5]);
    // C–P wins below 6, so an offer of 7 changes nothing.
    const offer = (k: number) => cost.map((r, i) => r.map((x, j) => (i === 2 && j === 0 ? k : x)));
    expect([7, 6, 5].map((k) => flowCost(offer(k), supply, demand) < 1000)).toEqual([false, false, true]);
  });
});
