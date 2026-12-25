import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F23';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
it('one shift against two is a whole exam question', () => expect(units.map((u) => u.marks ?? 7)).toEqual([7, 7, 14]));
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('unit costs: 3,400 a month at ₹ 100, ₹ 60 and ₹ 70 in cash', () => {
    const s = deskSheet(unit(1), 11);
    expect(s.prompt.text).toContain('40,800 units');
    // A month's material 3,40,000, wages 2,04,000, cash overheads 2,38,000, selling 34,000.
    const [m, w, o, x] = [340_000, 204_000, 238_000, 34_000];
    const progress = m + (w + o) / 2;
    const debtors = 1.5 * 0.75 * (m + w + o + x);
    const assets = 3 * m + progress + (m + w + o) + debtors + 100_000;
    expect(values(s)).toEqual({ progress, debtors, assets, owed: m + w / 2 + o, total: Math.round((assets - m - w / 2 - o) * 1.15) });
  });
  it('totals of a year: exports of ₹ 7,98,000 at 5% below the home price', () => {
    const v = values(deskSheet(unit(2), 11));
    // Whole cost 26,88,000, of which 80% of 25,20,000 went home.
    const abroad = 2_688_000 - 2_016_000;
    const debtors = 2_016_000 / 12 + abroad / 6;
    const assets = 65_000 + 112_000 + debtors + 27_000 + 130_000;
    expect(v).toEqual({ export: abroad, debtors, assets, owed: 130_000 + 30_000 + 83_000 + 16_000, total: (assets - 259_000) * 1.25 });
  });
  it('two shifts: line by line, 3,400 units at ₹ 310 and then 6,800 at ₹ 280', () => {
    const v = values(deskSheet(unit(3), 11));
    const one = 3400 * (2 * 180 + 245 + 310 + 3 * 390) - 3400 * (180 + 50 + 80);
    const two = 3400 * 360 * 1.75 + 3400 * 230 + 6800 * (280 + 3 * 390) - 6800 * (180 + 70) - 3400 * 60;
    expect(v).toEqual({ net1: one, cost2: 280, finished2: 1_904_000, net2: two, extra: two - one });
  });
});

describe('the printed statements add up over many seeds', () => {
  for (const k of [1, 2]) {
    it(unit(k).title, () => {
      sweep(unit(k), (s) => {
        const t = s.answer.flatMap((p) => p.tables ?? [])[0]!;
        const num = (x: string) => (x ? Number(x.replace(/[*,]/g, '')) : 0);
        const [a, b] = ['**Total (A)**', '**Total (B)**'].map((l) => t.rows.findIndex((r) => r[0] === l)) as [number, number];
        const inner = (from: number, to: number) => t.rows.slice(from, to).reduce((sum, r) => sum + num(r[1]!), 0);
        expect(inner(0, a)).toBe(values(s).assets);
        expect(inner(a, b)).toBe(values(s).owed);
        const [net, margin, total] = t.rows.slice(b + 1).map((r) => num(r[2]!)) as [number, number, number];
        expect(net).toBe(num(t.rows[a]![2]!) - num(t.rows[b]![2]!));
        expect(net + margin).toBe(total);
      });
    });
  }
  it(unit(3).title, () => {
    sweep(unit(3), (s) => {
      for (const c of [1, 2]) {
        const at = (l: RegExp) => line(s, /one shift and on two/, l, c);
        expect(at(/^Raw/) + at(/^Work/) + at(/^Finished/) + at(/^Debtors/) - at(/^Creditors/) - at(/^Wages/) - at(/^Overheads/)).toBe(at(/^Net/));
      }
      expect(line(s, /two shifts|two \(/, /^Net/, 2) - line(s, /two \(/, /^Net/, 1)).toBe(values(s).extra);
    });
  });
});
