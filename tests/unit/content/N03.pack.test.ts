import { describe, expect, it } from 'vitest';
import { LOOMS, LOOMS_SOLVED, MILL, pack } from '@/content/N/N03.pack';
import { dualModel, limitReach, priceOf, worthReach, type Model } from '@/engine/operations/programme';
import { templates } from '@/generators/N/N03';
import { packSuite } from './C01.suite';
import { bestOf, uses, type Row } from './N01.kit';
import { faultsOf, gridOf } from './N02.kit';

const rows = (m: Model): Row[] => m.needs.map((n) => ({ takes: [...n.takes], sense: n.sense, rhs: n.rhs }));
const best = (m: Model) => bestOf(rows(m), [...m.worth], m.aim);
const moved = (m: Model, i: number, by: number): Model => ({ ...m, needs: m.needs.map((n, k) => (k === i ? { ...n, rhs: n.rhs + by } : n)) });
const dearer = (m: Model, j: number, by: number): Model => ({ ...m, worth: m.worth.map((c, k) => (k === j ? c + by : c)) });

describe('N03 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the looms: plan, prices, and the proof through the dual', () => {
    expect(best(LOOMS)).toEqual({ value: 2300, at: [[20, 30]] });
    const last = LOOMS_SOLVED.last;
    expect([0, 1, 2].map((i) => priceOf(last, LOOMS.needs, i)!.toNumber() + 0)).toEqual([10, 30, 0]);
    const dual = dualModel(LOOMS);
    expect(dual.worth).toEqual([80, 50, -10]);
    expect(dual.limits).toEqual([{ takes: [1, 1, 0], sense: '>=', rhs: 40 }, { takes: [2, 1, -1], sense: '>=', rhs: 50 }]);
    expect(bestOf(dual.limits as Row[], dual.worth, 'min')).toEqual({ value: 2300, at: [[10, 30, 0]] });
  });

  it('the ranges of the lesson, by solving the changed problem', () => {
    const last = LOOMS_SOLVED.last;
    const loom = limitReach(last, LOOMS.needs, 0);
    expect([loom.down!.toNumber(), loom.up!.toNumber()]).toEqual([20, 20]);
    const step = (i: number, d: number) => best(moved(LOOMS, i, d + 1)).value - best(moved(LOOMS, i, d)).value;
    for (const d of [-20, -5, 0, 19]) expect(step(0, d)).toBeCloseTo(10, 6);
    expect(step(0, 20)).toBeCloseTo(0, 6);
    expect(step(0, -21)).toBeGreaterThan(10);
    expect(best(moved(LOOMS, 0, 30)).value - 2300).toBeCloseTo(200, 6);
    expect(best(moved(LOOMS, 0, 40)).value - 2300).toBeCloseTo(200, 6);
    // Dye hours: ₹ 30 for 20 more hours, and not after that.
    for (const d of [-10, 0, 19]) expect(step(1, d)).toBeCloseTo(30, 6);
    expect(step(1, 20)).toBeLessThan(30 - 1e-6);
    const shawl = worthReach(last, 0);
    expect([shawl.down!.toNumber(), shawl.up!.toNumber()]).toEqual([15, 10]);
    for (const d of [-14, 9]) expect(best(dearer(LOOMS, 0, d)).at).toEqual([[20, 30]]);
    for (const d of [-16, 11]) expect(best(dearer(LOOMS, 0, d)).at).not.toEqual([[20, 30]]);
  });

  it('the stole: worth ₹ 70 of hours, so ₹ 78 brings ₹ 8 more each', () => {
    const with3 = (c: number, least: number) => bestOf([
      { takes: [1, 2, 1], sense: '<=', rhs: 80 }, { takes: [1, 1, 2], sense: '<=', rhs: 50 }, { takes: [0, 1, 0], sense: '>=', rhs: 10 }, { takes: [0, 0, 1], sense: '=', rhs: least },
    ], [40, 50, c], 'max').value;
    expect(with3(78, 1) - with3(78, 0)).toBeCloseTo(8, 6);
    expect(with3(65, 1)).toBeLessThan(with3(65, 0));
  });

  it('the mill: the mix, the free price below nil, and equal values', () => {
    const b = best(MILL);
    expect(b.at[0]!.map(Math.round)).toEqual([20, 0, 80]);
    expect(b.value).toBeCloseTo(680, 6);
    const dual = dualModel(MILL);
    expect([dual.worth, dual.free]).toEqual([[100, 220], [true, false]]);
    const y = [-2, 4];
    expect(dual.limits.map((l) => l.rhs - uses(l.takes, y))).toEqual([0, 2, 0]);
    expect(uses(dual.worth, y)).toBe(680);
    expect(best(moved(MILL, 0, 1)).value - b.value).toBeCloseTo(-2, 6);
    expect(best(moved(MILL, 1, 1)).value - b.value).toBeCloseTo(4, 6);
  });

  it('the handwritten figures', () => {
    // Prices 8 and 4 keep all three lines, with a gap only for the product that is not made.
    expect([[2, 1, 20], [1, 3, 18], [1, 2, 16]].map(([a, b, c]) => a! * 8 + b! * 4 - c!)).toEqual([0, 2, 0]);
    expect([-6 + 12 / 2, -5 + 20 / 4]).toEqual([0, 0]);
  });

  it('the table of the lesson is whole and narrow', () => {
    const tables = pack.lesson.flatMap((b) => ('table' in b && b.table?.head[0]?.startsWith('Basis') ? [b.table] : []));
    expect(tables).toHaveLength(1);
    expect(tables[0]!.head.length).toBeLessThanOrEqual(7);
    expect(faultsOf(gridOf(tables[0]!))).toEqual([]);
  });
});
