import { describe, expect, it } from 'vitest';
import { BACK, MACHINES, OUT, PROFIT, TOWNS, pack } from '@/content/N/N06.pack';
import { templates } from '@/generators/N/N06';
import { waits } from '@/generators/N/N06.shared';
import type { Costs } from '@/engine/operations/assignment';
import { packSuite } from './C01.suite';
import { add } from './N04.kit';

const orders = (xs: readonly number[]): number[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])));
/** Every way to give each row a column of its own, with its total; barred pairs are left out. */
const plans = (t: Costs) => orders(t[0]!.map((_, j) => j)).map((p) => p.slice(0, t.length)).filter((p, i, all) => all.findIndex((q) => q.join() === p.join()) === i && p.every((c, r) => t[r]![c] !== null))
  .map((p) => ({ p: p.map((c) => c + 1).join(''), total: add(p.map((c, r) => t[r]![c]!)) }));
const low = (t: Costs) => { const all = plans(t); const z = Math.min(...all.map((x) => x.total)); return { z, by: all.filter((x) => x.total === z).map((x) => x.p) }; };
const high = (t: Costs) => { const all = plans(t); const z = Math.max(...all.map((x) => x.total)); return { z, by: all.filter((x) => x.total === z).map((x) => x.p) }; };

describe('N06 topic pack', () => {
  packSuite(pack, templates, 20);

  it('five contracts: two best plans of 200, and the same total from the reductions', () => {
    expect(high(PROFIT)).toEqual({ z: 200, by: ['2135', '2435'] });
    expect(high(PROFIT.map((r) => r.map((x) => x ?? 38)))).toEqual({ z: 202, by: ['2315'] });
    // Reductions by hand: 60 less each profit, then the lowest of each row, then one improvement by 2.
    const loss = [...PROFIT.map((r) => r.map((x) => (x === null ? null : 60 - x))), [60, 60, 60, 60, 60]];
    const off = loss.map((r) => Math.min(...r.filter((x): x is number => x !== null)));
    expect(off).toEqual([0, 26, 10, 2, 60]);
    expect(loss[0]!.map((_, j) => Math.min(...loss.map((r, i) => (r[j] === null ? 99 : r[j]! - off[i]!))))).toEqual([0, 0, 0, 0, 0]);
    expect(low(loss).z).toBe(100);
    expect(5 * 60 - 100).toBe(200);
  });

  it('the new machine', () => {
    expect(low(MACHINES.map((r) => r.slice(0, 4)))).toEqual({ z: 122, by: ['2341'] });
    expect(low(MACHINES)).toEqual({ z: 104, by: ['1354'] });
  });

  it('five towns: assignment, both branches, the shortest round and the nearest-town rule', () => {
    const km = (o: string) => add([...o].map((x, i) => TOWNS['ABCDE'.indexOf(x)]!['ABCDE'.indexOf(o[(i + 1) % 5]!)]!));
    const bar = (a: number, b: number) => TOWNS.map((r, i) => r.map((x, j) => (i === a && j === b ? null : x)));
    expect(low(TOWNS)).toEqual({ z: 84, by: ['43512'] });
    expect(low(bar(3, 0))).toEqual({ z: 85, by: ['41532'] });
    expect(low(bar(0, 3))).toEqual({ z: 86, by: ['35412'] });
    const rounds = orders([1, 2, 3, 4]).map((o) => ['A', ...o.map((x) => 'ABCDE'[x])].join(''));
    expect(Math.min(...rounds.map(km))).toBe(85);
    expect([km('ADCEB'), km('ADEBC')]).toEqual([85, 107]);
  });

  it('the crews', () => {
    const w = waits(OUT, BACK, 5);
    expect(w.least).toEqual([[16, 5, 7], [18, 17, 9], [20, 19, 9]]);
    expect([w.inY[0]![0], w.inX[0]![0], w.inY[0]![1], w.inX[0]![1], w.inX[1]![0], w.inY[2]![2]]).toEqual([28, 16, 5, 15, 18, 9]);
    expect(low(w.least)).toEqual({ z: 32, by: ['213'] });
    expect([low(w.inY).z, low(w.inX).z]).toEqual([40, 44]);
  });
});
