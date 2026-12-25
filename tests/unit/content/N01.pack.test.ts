import { describe, expect, it } from 'vitest';
import { MELT, MELT_BEST, MELT_CORNERS, NO_SUPPLY, ROADS, ROAD_LIMITS, pack } from '@/content/N/N01.pack';
import { templates } from '@/generators/N/N01';
import { packSuite } from './C01.suite';
import { bestOf, clashes, cornersOf, type Row } from './N01.kit';

const rows = (ls: typeof MELT.limits): Row[] => ls.map((l) => ({ takes: [l.a, l.b], sense: l.sense, rhs: l.rhs }));

describe('N01 topic pack', () => {
  packSuite(pack, templates, 19);

  it('the melt: corners, cheapest plan, idle copper limit, and the price of the short supply', () => {
    expect(MELT_CORNERS).toEqual([[40, 50], [100, 50], [60, 30]]);
    const best = bestOf(rows(MELT.limits), [...MELT.cost], 'min');
    expect([best.value, best.at]).toEqual([MELT_BEST.value, [[40, 50]]]);
    expect(MELT_BEST.value).toBe(3300);
    expect(cornersOf(rows(MELT.limits.filter((_, i) => i !== 1)))).toHaveLength(3);
    expect(bestOf(rows(MELT.limits.slice(0, 3)), [45, 30], 'min').at).toEqual([[30, 60]]);
    expect(NO_SUPPLY.value).toBe(3150);
    // Exactly 90 tonnes: the stretch from (40, 50) to (60, 30).
    expect(cornersOf([{ takes: [1, 1], sense: '=', rhs: 90 }, ...rows(MELT.limits.slice(1))]).map((p) => p[0]).sort()).toEqual([40, 60]);
    // At most 5% impurity: 5x ≤ y, 60 tonnes at most; with 75 tonnes of Q, 90.
    const soft = (Q: number): Row[] => [{ takes: [5, -1], sense: '<=', rhs: 0 }, { takes: [0, 1], sense: '<=', rhs: Q }];
    expect(bestOf(soft(50), [1, 1], 'max').value).toBeCloseTo(60, 9);
    expect(bestOf(soft(75), [1, 1], 'max').value).toBeCloseTo(90, 9);
    expect(5 * 10 + 50).toBe(100);
  });

  it('the graph: no line through a word, no two words on each other, and the costs beside the corners', () => {
    const [svg] = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(clashes(svg!)).toEqual([]);
    MELT_CORNERS.forEach(([x, y]) => expect(svg).toContain(`(${x}, ${y}): ${(45 * x + 30 * y).toLocaleString('en-IN')}`));
  });

  it('the checks: 7% impurity gives x ≤ y, and 25 tonnes of Q allow 75 in all', () => {
    for (const [x, y] of [[3, 3], [4, 3], [3, 4]] as const) expect(10 * x + 4 * y <= 7 * (x + y)).toBe(x <= y);
    expect(bestOf([{ takes: [1, -2], sense: '<=', rhs: 0 }, { takes: [0, 1], sense: '<=', rhs: 25 }], [1, 1], 'max').value).toBeCloseTo(75, 9);
  });

  it('the roads: the objective and the best plan hold for all whole loads', () => {
    const { stock, need, freight } = ROADS;
    let best = { x: 0, y: 0, z: Infinity };
    for (let x = 0; x <= 20; x++) for (let y = 0; y <= 25; y++) {
      const loads = [x, y, stock[0]! - x - y, need[0]! - x, need[1]! - y, x + y - 15];
      const z = loads.reduce((s, v, i) => s + v * freight.flat()[i]!, 0);
      expect(z).toBe(425 - 2 * x - 6 * y);
      if (loads.every((v) => v >= 0) && z < best.z) best = { x, y, z };
    }
    expect(best).toEqual({ x: 15, y: 25, z: 245 });
    expect(bestOf(rows(ROAD_LIMITS), [-2, -6], 'min').value + 425).toBeCloseTo(245, 9);
  });

  it('the handwritten questions hold', () => {
    // Coaches: 2x + 5y ≤ 24, x ≤ 3.
    const plans = [0, 1, 2, 3].flatMap((x) => [0, 1, 2, 3, 4].filter((y) => 2 * x + 5 * y <= 24).map((y) => ({ x, y, z: 4 * x + 9 * y })));
    expect(plans.sort((p, q) => q.z - p.z)[0]).toEqual({ x: 2, y: 4, z: 44 });
    // The weaver: twice the yarn leaves the looms alone.
    const loom: Row = { takes: [1, 1], sense: '<=', rhs: 60 };
    expect(bestOf([loom, { takes: [1, 0], sense: '<=', rhs: 70 }], [3, 2], 'max').value).toBeCloseTo(180, 9);
    expect(bestOf([loom, { takes: [3, 2], sense: '<=', rhs: 150 }], [5, 4], 'max').at.map((p) => p.map(Math.round))).toEqual([[30, 30]]);
  });
});
