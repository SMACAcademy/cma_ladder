import { describe, expect, it } from 'vitest';
import { BEST, CORNERS } from '@/content/V/V05.drawing';
import { LOANS, PROJECTS, RULES, SETS, SPLIT, WIDER, pack, setLabel } from '@/content/V/V05.pack';
import { allSets, keepsConditions } from '@/engine/investment/rationing';
import { templates } from '@/generators/V/V05';
import { packSuite } from './C01.suite';

describe('V05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example: every row of the table, and no better set left out', () => {
    const example = pack.lesson.find((b) => b.type === 'example')!;
    const rows = (example.type === 'example' ? example.table!.rows : []).map((r) => r.map((x) => x.replace(/\*/g, '')));
    for (const [set, now, next, npv, can] of rows as [string, string, string, string, string][]) {
      const picks = set.split(' + ').map((l) => 'ABCDE'.indexOf(l));
      const add = (f: (i: number) => number) => picks.reduce((a, i) => a + f(i), 0);
      expect([add((i) => PROJECTS[i]!.outlays[0]!), add((i) => PROJECTS[i]!.outlays[1]!), add((i) => PROJECTS[i]!.npv)]).toEqual([now, next, npv].map(Number));
      expect(can.startsWith('Yes')).toBe(Number(now) <= 100 && Number(next) <= 50);
    }
    expect(setLabel(SETS[0]!.picks)).toBe('B + C + E');
    expect(SETS[0]!.npv).toBe(45);
    expect(setLabel(WIDER[0]!.picks)).toBe('A + C + E');
    expect(WIDER[0]!.npv - SETS[0]!.npv).toBe(6);
    // All sets that keep the conditions with an NPV of 32 or more and a first outlay within 100 are in the table.
    const kept = allSets(5).filter((p) => keepsConditions(p, RULES));
    expect(kept).toHaveLength(18);
    const strong = kept.filter((p) => p.reduce((a, i) => a + PROJECTS[i]!.npv, 0) >= 32 && p.reduce((a, i) => a + PROJECTS[i]!.outlays[0]!, 0) <= 100);
    expect(strong).toHaveLength(rows.length);
  });

  it('the split plan, its prices and the two loans', () => {
    expect(SPLIT.shares[0]).toBeCloseTo(0.75, 9);
    expect(SPLIT.shares[1]).toBeCloseTo(0.625, 9);
    expect(SPLIT.npv).toBeCloseTo(34.25, 9);
    expect(SPLIT.prices[0]).toBeCloseTo(0.275, 9);
    expect(SPLIT.prices[1]).toBeCloseTo(0.25, 9);
    expect(70 * 0.275 + 60 * 0.25).toBeCloseTo(34.25, 9);
    expect(LOANS.free).toBeCloseTo(42.8, 9);
    expect((1.275 / 1.143 - 1) * 100).toBeCloseTo(11.5, 1);
    expect(LOANS.short).toBeCloseTo(11.5, 0);
    expect(CORNERS).toHaveLength(5);
    expect(CORNERS.some(([a, b]) => Math.abs(a - BEST[0]) < 1e-9 && Math.abs(b - BEST[1]) < 1e-9)).toBe(true);
  });

  it('hand-written figures hold', () => {
    expect(30 + 32 / 2).toBe(46);
    expect(32 + (20 / 60) * 30).toBeCloseTo(42, 9);
    expect(1 + (2 / 3) * 1.5).toBeCloseTo(2, 9);
    expect(5 + (1 / 3) * 1.5).toBeCloseTo(5.5, 9);
    expect(1.3 * 1.1).toBeCloseTo(1.43, 9);
  });
});
