import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F12';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (x: string) => Number(x.replace(/[*%₹, ]/g, '').replace('−', '-'));
const tableOf = (s: Parameters<Parameters<typeof sweep>[1]>[0], re: RegExp) => s.answer.flatMap((p) => p.tables ?? []).find((t) => re.test(t.caption ?? ''))!;

describe('F12 written questions over many seeds', () => {
  it('Z: the products add up, the zone is the right one, and the limit gives 1.81 again', () => {
    const zones = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const rows = tableOf(s, /^Z-score/).rows;
      expect(rows.slice(0, 5).reduce((n, r) => n + read(r[3]!), 0)).toBeCloseTo(v.z! / 100, 6);
      expect(read(rows[5]![3]!)).toBeCloseTo(v.z! / 100, 6);
      const text = s.answer.map((p) => p.text).join(' ');
      expect(/in the \*\*safe zone/.test(text)).toBe(v.z! > 299);
      expect(/in the \*\*grey zone/.test(text)).toBe(v.z! >= 181 && v.z! <= 299);
      zones.add(String(v.z! > 299));
      const debts = v.market! / (v.x4! / 100);
      expect(v.z! / 100 - (0.6 * (v.market! - v.limit!)) / debts).toBeCloseTo(1.81, 5);
      expect(v.limit!).toBeGreaterThan(0);
    });
    expect(zones.size).toBe(2);
  });

  it('M: the products add up and the warning lies on the right side', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const rows = tableOf(s, /^M-score/).rows;
      const m = read(rows.at(-1)![3]!);
      expect(rows.slice(0, 8).reduce((n, r) => n + read(r[3]!), 0) - 4.84).toBeCloseTo(m, 1);
      expect((values(s) as Record<string, number>).top! / 100 - 4.84).toBeCloseTo(m, 6);
      const warns = /gives a warning/.test(s.answer.map((p) => p.text).join(' '));
      expect(warns).toBe(m > -1.78);
      seen.add(warns);
    });
    expect(seen.size).toBe(2);
  });

  it('F: the points printed add up, and many scores turn up', () => {
    const scores = new Set<number>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const points = tableOf(s, /^F-score/).rows.filter((r) => /^\d\./.test(r[0]!)).map((r) => read(r[3]!));
      expect(points).toHaveLength(9);
      expect(points.reduce((a, b) => a + b, 0)).toBe(v.all);
      expect(points.slice(0, 4).reduce((a, b) => a + b, 0)).toBe(v.one);
      expect(points.slice(0, 7).reduce((a, b) => a + b, 0)).toBe(v.seven);
      scores.add(v.all!);
    });
    expect(scores.size).toBeGreaterThanOrEqual(5);
  });

  it('F: the question states the bands that the answer uses', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      expect(s.conventions.join(' ')).toContain('8 or 9 is called strong, and one of 0 to 2 weak');
      const all = (values(s) as Record<string, number>).all!;
      const band = /The score is (strong|weak|in the middle)/.exec(s.answer.map((p) => p.text).join(' '))![1]!;
      expect(band).toBe(all >= 8 ? 'strong' : all <= 2 ? 'weak' : 'in the middle');
      seen.add(band);
    }, 400);
    expect(seen.size).toBeGreaterThanOrEqual(2);
  });
});
