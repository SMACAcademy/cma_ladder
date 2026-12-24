import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V04';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V04.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s]/g, ''));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const rows = (s: DeskSheet, t: number) => s.prompt.tables![t]!.rows;

describe('worked by hand from the printed figures', () => {
  it('whole project: net present value without rounding on the way, and both kinds of advice', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [units_, outlay, share, tax, real] = [pick(s, /would sell ([\d,]+) /), pick(s, /for ₹ ([\d,]+)\. It will/), pick(s, /capital of (\d+)%/), pick(s, /tax rate is (\d+)%/), pick(s, /want (\d+)% a year in real/)];
      const [p, m, w, r] = rows(s, 0).map((x) => [read(x[1]!), Number.parseFloat(x[2]!) || 0]) as [number, number][] as [[number, number], [number, number], [number, number], [number, number]];
      const f = rows(s, 1).map((x) => Number(x[2]));
      const infl = pick(s, /general inflation is (\d+)%/);
      f.forEach((x, i) => expect(x).toBeCloseTo(((1 + real / 100) * (1 + infl / 100)) ** -(i + 1), 3));
      // Another route: after-tax lines one by one, and the tax shield as an annuity.
      let npv = -outlay;
      for (let t = 1; t <= 4; t++) {
        const up = (x: [number, number]) => x[0] * (1 + x[1] / 100) ** t;
        npv += f[t - 1]! * (1 - tax / 100) * (units_ * up(p) - units_ * up(m) - up(w) - r[0]);
        npv += (f[t - 1]! * (outlay / 4) * tax) / 100;
      }
      const s1 = (units_ * p[0] * (1 + p[1] / 100) * share) / 100;
      const q = 1 + p[1] / 100;
      npv -= s1 * (1 + (q - 1) * f[0]! + (q * q - q) * f[1]! + (q ** 3 - q * q) * f[2]! - q ** 3 * f[3]!);
      const go = s.answer[4]!.text.includes('**Buy the line.**');
      expect(npv > 0).toBe(go);
      expect(Math.abs(Math.abs(npv) - c.npv!)).toBeLessThan(6);
      const said = pick(s, /value is ₹ ([\d,]+)\./);
      expect(Math.abs(said - npv - c.gap!)).toBeLessThan(6);
      // The manager's figure: one year at today's prices, taxed, at the real rate.
      const cash = units_ * (p[0] - m[0]) - w[0] - r[0];
      const fr = rows(s, 1).reduce((a, x) => a + Number(x[1]), 0);
      expect(Math.abs((cash - ((cash - outlay / 4) * tax) / 100) * fr - outlay - said)).toBeLessThan(5);
      expect(line(s, /Yearly cash/, /^Cash profit/, 1)).toBe(c.first);
      expect(s.answer[0]!.tables![0]!.rows[10]!.slice(1).reduce((a, x) => a + read(x), 0)).toBeGreaterThan(c.pv! - 4);
      seen.add(go);
    });
    expect(seen.size).toBe(2);
  });

  it('two routes: both present values agree with exact arithmetic, and a rent that is left alone in real terms does not', () => {
    const seen = new Set<boolean>();
    let turned = 0;
    sweep(unit(2), (s) => {
      const c = values(s);
      const [outlay, rent, infl, m] = [pick(s, /for ₹ ([\d,]+), paid now/), pick(s, /rent of ₹ ([\d,]+) at the end/), pick(s, /general prices, by (\d+)%/), pick(s, /cost of capital is ([\d.]+)%/)];
      const today = rows(s, 0).map((r) => read(r[1]!));
      const exact = today.reduce((a, x, i) => a + (x * (1 + infl / 100) ** (i + 1) - rent) / (1 + m / 100) ** (i + 1), 0);
      expect(Math.abs(exact - c.pv!)).toBeLessThan(250);
      expect(Math.abs(exact - c.real!)).toBeLessThan(250);
      const r = (1 + m / 100) / (1 + infl / 100);
      const extra = [1, 2, 3].reduce((a, t) => a + (rent - rent / (1 + infl / 100) ** t) / r ** t, 0);
      expect(Math.abs(extra - c.miss!)).toBeLessThan(60);
      const go = s.answer[1]!.text.includes('**Build.**');
      expect(exact > outlay).toBe(go);
      expect(s.answer[4]!.text.includes('would even turn')).toBe(go && exact - extra < outlay);
      if (s.answer[4]!.text.includes('would even turn')) turned += 1;
      seen.add(go);
    });
    expect(seen.size).toBe(2);
    expect(turned).toBeGreaterThan(0);
  });

  it('contract: nil at the lowest price, and both offers win at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [n, outlay, cost, g, fast] = [pick(s, /: ([\d,]+) [a-z ]+ a year for three/), pick(s, /for ₹ ([\d,]+) now/), pick(s, /costs ₹ ([\d,]+) in cash/), pick(s, /expected to rise by (\d+)% a year/), pick(s, /index rise by (\d+)% a year/)];
      const f = rows(s, 0).map((r) => Number(r[1]));
      const all = f.reduce((a, b) => a + b, 0);
      const run = (r: number) => f.reduce((a, x, i) => a + x * (1 + r / 100) ** (i + 1), 0);
      const value = (price: number, r: number) => n * (price * all - cost * run(r)) - outlay;
      expect(value(c.low!, g)).toBeGreaterThanOrEqual(-3);
      expect(value(c.low! - 1, g)).toBeLessThan(0);
      const [p, q] = [pick(s, /Fixed:\*\* ₹ ([\d,]+)/), pick(s, /Clause:\*\* ₹ ([\d,]+)/)];
      expect(p).toBeGreaterThan(q);
      expect(Math.abs(value(p, g) - c.fixed!)).toBeLessThan(5);
      expect(Math.abs(Math.abs(value(p, fast)) - c.fixed2!)).toBeLessThan(5);
      // Under the clause the margin of today grows with the index.
      expect(Math.abs(n * (q - cost) * run(g) - outlay - c.moving!)).toBeLessThan(5);
      expect(Math.abs(n * (q - cost) * run(fast) - outlay - c.moving2!)).toBeLessThan(5);
      const clause = s.answer[5]!.text.includes('**Take the clause.**');
      expect(value(p, fast) < 0).toBe(clause);
      seen.add(clause);
    });
    expect(seen.size).toBe(2);
  });

  it('case: every remark comes up, and each is answered in its order', () => {
    const titles = new Set<string>();
    sweep(unit(4), (s) => {
      const points = s.answer[0]!.text.split('\n').filter((l) => /^\d\. /.test(l));
      expect(points).toHaveLength(3);
      for (const p of points) titles.add(/\*\*(.+?)\.\*\*/.exec(p)![1]!);
    });
    expect(titles.size).toBe(6);
  });
});
