import { describe, expect, it } from 'vitest';
import { BATCH, BATCH_SOLVED, CLASH, POTTERY, POTTERY_SOLVED, TIED, pack } from '@/content/N/N02.pack';
import { amount, freeColumns, solveModel, type Model } from '@/engine/operations/programme';
import { templates } from '@/generators/N/N02';
import { packSuite } from './C01.suite';
import { bestOf, cornersOf, type Row } from './N01.kit';
import { faultsOf, gridOf } from './N02.kit';

const rows = (m: Model): Row[] => m.needs.map((n) => ({ takes: [...n.takes], sense: n.sense, rhs: n.rhs }));
const best = (m: Model) => bestOf(rows(m), [...m.worth], m.aim);

describe('N02 topic pack', () => {
  packSuite(pack, templates, 19);

  it('the pottery: three tables, the best plan, and the cost of the promise', () => {
    expect(best(POTTERY)).toEqual({ value: 660, at: [[6, 24]] });
    expect(POTTERY_SOLVED.stages.map((s) => s.z.k.toNumber())).toEqual([0, 480, 660]);
    const last = POTTERY_SOLVED.last;
    expect(['x₁', 'x₂', 's₁', 's₂', 's₃'].map((n) => amount(last.table, n).toNumber())).toEqual([6, 24, 4, 0, 0]);
    expect(last.index[last.table.names.indexOf('s₃')]!.k.toNumber()).toBe(-10);
    expect(best({ ...POTTERY, needs: POTTERY.needs.slice(0, 2) })).toEqual({ value: 700, at: [[10, 20]] });
    expect(POTTERY_SOLVED.stages[0]!.turn!.ratios.map((r) => r!.toNumber())).toEqual([40, 30, 24]);
    expect(POTTERY_SOLVED.stages[1]!.turn!.ratios.filter(Boolean).map((r) => r!.toNumber())).toEqual([8, 6]);
  });

  it('the special cases of the pottery', () => {
    const clash = solveModel(CLASH);
    expect(clash.ending).toBe('none');
    expect(amount(clash.last.table, 'A₃').toNumber()).toBe(4);
    expect(cornersOf(rows(CLASH))).toHaveLength(0);
    const tied = solveModel(TIED);
    expect(freeColumns(tied.last).map((j) => tied.last.table.names[j])).toEqual(['s₃']);
    expect(best(TIED).value).toBe(600);
    expect(best(TIED).at).toHaveLength(2);
    const open = solveModel({ aim: 'max', worth: [3, 1], needs: [{ takes: [1, -1], sense: '<=', rhs: 5 }] });
    expect(open.ending).toBe('endless');
    expect(open.last.index[1]!.k.toNumber()).toBe(4);
    // 38 lamps from 30 hours: 8 are missing.
    expect(amount(solveModel({ ...POTTERY, needs: POTTERY.needs.map((n, i) => (i === 2 ? { ...n, rhs: 38 } : n)) }).last.table, 'A₃').toNumber()).toBe(8);
  });

  it('the batch: first figures in M, and the cheapest mix', () => {
    const b = best(BATCH);
    expect(b.value).toBeCloseTo(660, 9);
    expect(b.at[0]!.map(Math.round)).toEqual([20, 0, 80]);
    const s0 = BATCH_SOLVED.stages[0]!;
    expect([s0.z.m.toNumber(), s0.index[0]!.m.toNumber(), s0.index[0]!.k.toNumber()]).toEqual([320, -4, 9]);
    const steps = BATCH_SOLVED.stages.flatMap((s) => (s.turn ? [`${s.table.names[s.turn.col]} for ${s.table.names[s.table.basis[s.turn.row]!]}`] : []));
    expect(steps).toEqual(['x₁ for A₂', 'x₂ for A₁', 'x₃ for x₂']);
    expect(s0.turn!.ratios.map((r) => r!.toNumber())).toEqual([100, 220 / 3]);
  });

  it('the tables of the lesson are whole and narrow', () => {
    const tables = pack.lesson.flatMap((b) => ('table' in b && b.table?.head[0]?.startsWith('Basis') ? [b.table] : []));
    expect(tables).toHaveLength(3);
    for (const t of tables) {
      expect(t.head.length).toBeLessThanOrEqual(7);
      expect(faultsOf(gridOf(t))).toEqual([]);
    }
  });
});
