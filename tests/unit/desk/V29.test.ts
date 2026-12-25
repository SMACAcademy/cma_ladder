import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V29';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V29.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const flat = (x: string) => Number(x.replace('−', '-').replace(/[₹%,\s*]/g, ''));
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');

describe('worked by hand from the printed figures', () => {
  it('two savers: the safest mixture beats its neighbours, and the crisis turns out both ways', () => {
    const helps = { yes: 0, no: 0 };
    sweep(unit(1), (s) => {
      const c = values(s);
      const [a, b] = s.prompt.tables![0]!.rows.map((r) => flat(r[2]!)) as [number, number];
      const r = flat(/returns is (−?[\d.]+)\. /.exec(s.prompt.text)![1]!);
      const v = (w: number) => (w * a) ** 2 + ((1 - w) * b) ** 2 + 2 * w * (1 - w) * a * b * r;
      const w = c.safe! / 100;
      expect(v(w)).toBeLessThan(Math.min(v(w - 0.01), v(w + 0.01)));
      expect(v(w)).toBeLessThan(a * a);
      const rows = s.answer[0]!.tables![0]!.rows.map((x) => x.map(flat));
      rows.forEach((x) => expect(x[3]).toBeCloseTo(v(x[0]! / 100), 2));
      expect(c.half).toBe(rows[2]![3]);
      if (all(s).includes('**still helps**')) helps.yes++; else helps.no++;
    });
    expect(Math.min(helps.yes, helps.no)).toBeGreaterThan(20);
  });

  it('baskets: both verdicts come up, and one share less would miss the goal', () => {
    const [seen, go] = [new Set<string>(), { n: 0 }];
    sweep(unit(2), (s) => {
      const c = values(s);
      const [v, cov] = s.prompt.tables![0]!.rows.map((r) => flat(r[1]!)) as [number, number];
      const goal = Number(/of (\d+)% or less/.exec(s.prompt.text)![1]);
      expect(cov + (v - cov) / c.need!).toBeLessThanOrEqual(goal * goal + 1e-9);
      expect(cov + (v - cov) / (c.need! - 1)).toBeGreaterThan(goal * goal);
      if (all(s).includes('Advice: go to')) go.n++;
      expect(all(s).includes('Advice: go to')).toBe(c.gain! > c.cost!);
      seen.add(s.prompt.text);
    });
    expect(go.n).toBeGreaterThan(60);
    expect(go.n).toBeLessThan(240);
    expect(seen.size).toBeGreaterThan(100);
  });

  it('three shares: the money adds up, and the plan has less risk than others with the same return', () => {
    const short = { yes: 0, no: 0 };
    sweep(unit(3), (s) => {
      const c = values(s);
      const rows = s.answer[3]!.tables![0]!.rows;
      const money = rows.map((r) => flat(r[4]!));
      const own = Number(/has ₹ ([\d,]+) for/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(money.reduce((a, b) => a + b, 0)).toBe(own);
      expect(Math.abs(money[0]!)).toBe(c.first);
      const t = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(flat));
      const w = money.map((x) => x / own);
      const e = t.map((r) => r[0]!);
      const v = (x: readonly number[]) => x.reduce((a, y, i) => a + y * x.reduce((b, z, j) => b + z * t[i]![j + 1]!, 0), 0);
      // A step that keeps the sum of the weights and the return.
      const d = [e[1]! - e[2]!, e[2]! - e[0]!, e[0]! - e[1]!].map((x) => x / 1000);
      expect(v(w)).toBeLessThan(v(w.map((x, i) => x + d[i]!)));
      expect(v(w)).toBeLessThan(v(w.map((x, i) => x - d[i]!)));
      expect(w.reduce((a, x, i) => a + x * e[i]!, 0)).toBeCloseTo(Number(/return of ([\d.]+)% with/.exec(s.prompt.text)![1]), 6);
      if (money[0]! < 0) short.yes++; else short.no++;
    });
    expect(Math.min(short.yes, short.no)).toBeGreaterThan(20);
  });
});
