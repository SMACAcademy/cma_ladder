import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D06';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D06.d1'], noAccounts: units.map((u) => u.id) });

describe('the right chart', () => {
  it('four different charts, three faults with cures, and every chart is asked for', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      const charts = s.answer[0]!.tables![0]!.rows.map((r) => r[1]!);
      expect(new Set(charts).size).toBe(4);
      charts.forEach((c) => seen.add(c));
      expect(s.answer[1]!.tables![0]!.rows).toHaveLength(3);
    });
    expect(seen.size).toBe(8);
  });
});

describe('a crosstab', () => {
  it('adds up both ways, and the largest number is not the highest rate', () => {
    sweep(units[1]!, (s) => {
      const v = values(s) as Record<string, number>;
      const n = (x: string) => Number(x.replace(/[^\d.]/g, ''));
      const rows = s.prompt.tables![0]!.rows;
      for (const i of [0, 2]) expect(n(rows[i]![1]!) + n(rows[i]![2]!)).toBe(n(rows[i]![3]!));
      for (const k of [2, 3, 4]) expect(rows.slice(0, 3).reduce((t, r) => t + n(r[k]!), 0)).toBe(n(rows[3]![k]!));
      expect(v.till! + n(rows[1]![2]!)).toBe(n(rows[1]![3]!));
      expect(v.small!).toBeGreaterThan(v.big!);
      expect(n(rows[0]![4]!)).toBeGreaterThan(n(rows[2]![4]!));
      expect(v.degrees! / 360).toBeCloseTo(n(rows[1]![3]!) / n(rows[3]![3]!), 9);
    });
  });
});
