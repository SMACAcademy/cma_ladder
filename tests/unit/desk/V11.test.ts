import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V11';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V11.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));
const factor = (c: string) => read(c, /is worth ₹ ([\d.]+) today/);

describe('worked by hand from the printed figures', () => {
  it('ranking: each limit brings the NPV to nil, the margins rise down the table, and the contract is signed only at times', () => {
    const [signed, danger] = [new Set<boolean>(), new Set<string>()];
    sweep(unit(1), (s) => {
      const [t, c, A] = [s.prompt.text, values(s), factor(s.conventions[0]!)];
      const [out, units_, price, cost, fixed] = [read(t, /outlay is ₹ ([\d,]+)/), read(t, /sell ([\d,]+) units/), read(t, /a year at ₹ ([\d,]+) each/), read(t, /cost is ₹ ([\d,]+) a unit/), read(t, /in cash are ₹ ([\d,]+) a/)];
      const npv = (p: number, u: number, v: number) => (u * (p - v) - fixed) * A - out;
      expect(Math.abs(npv(price, units_, cost) - c.npv!)).toBeLessThan(1);
      expect(Math.abs(npv(c.low!, units_, cost))).toBeLessThan(units_ * A);
      expect(Math.abs(npv(price, units_, c.high!))).toBeLessThan(units_ * A);
      expect(npv(price, c.few! - 1, cost)).toBeLessThan(5);
      expect(npv(price, c.few!, cost)).toBeGreaterThan(-5);
      const m = s.answer[2]!.tables![0]!.rows.map((r) => Number(/([\d.]+)%/.exec(r[3]!)![1]));
      expect([...m].sort((a, b) => a - b)).toEqual(m);
      const yes = s.answer[5]!.text.includes('**Sign it.**');
      expect(yes).toBe(c.cover! < c.npv!);
      signed.add(yes);
      // Signed only if no factor that stays open can end what is left of the plan.
      if (yes) {
        const cheaper = Number(/\(e\).*?₹ ([\d,]+)/.exec(t)![1]!.replace(/,/g, ''));
        const [dp, du, dv, di] = s.prompt.tables![0]!.rows.map((r) => Number(/(\d+)%/.exec(r[1]!)![1]) / 100) as [number, number, number, number];
        const cost2 = s.answer[4]!.text.includes('**Variable cost per unit.**');
        const [p2, v2] = cost2 ? [price, cost + cheaper] : [price - cheaper, cost];
        const left = [npv(p2, units_, v2), npv(p2, units_, v2) - di * out, ...(cost2 ? [npv(p2 * (1 - dp), units_, v2), npv(p2, units_ * (1 - du), v2)] : [npv(p2, units_, v2 * (1 + dv))])];
        expect(Math.min(...left)).toBeGreaterThan(-1);
      }
      danger.add(/\*\*([^*]+)\.\*\*/.exec(s.answer[4]!.text)![1]!);
    });
    expect(signed.size).toBe(2);
    expect(danger.size).toBe(3);
  });

  it('tax: year by year, the limits bring the NPV to nil, and the higher rate ends the plan at times', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [t, c, A] = [s.prompt.text, values(s), factor(s.conventions[0]!)];
      const [out, n, sales, costs, now, later] = [read(t, /outlay of ₹ ([\d,]+)/), read(t, /life of (\d+) years/), read(t, /sales are planned at ₹ ([\d,]+)/), read(t, /cash costs at ₹ ([\d,]+)/), read(t, /Tax is (\d+)%/) / 100, read(t, /tax rate to (\d+)%/) / 100];
      const npv = (S: number, I: number, r: number) => { const gross = S - costs; return (gross - r * (gross - I / n)) * A - I; };
      expect(Math.abs(npv(sales, out, now) - c.npv!)).toBeLessThan(3);
      expect(Math.abs(npv(sales - c.fall!, out, now))).toBeLessThan(5);
      expect(Math.abs(npv(sales, out + c.up!, now))).toBeLessThan(5);
      const lives = npv(sales, out, later) > 0;
      expect(s.answer[4]!.text.includes('The plan still pays.')).toBe(lives);
      seen.add(lives);
      if (t.includes('A law on the new tax rate')) expect(s.answer[5]!.text.includes('need not wait for the law')).toBe(lives);
    });
    expect(seen.size).toBe(2);
  });

  it('stories: the average leans on the chances, and all three ways out come up', () => {
    const seen = new Map<string, number>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [a, b, d] = s.prompt.tables![0]!.rows[0]!.slice(1).map((x) => parseInt(x, 10) / 100) as [number, number, number];
      expect(Math.abs(b * c.base! + d * c.best! - a * c.loss! - c.mean!)).toBeLessThan(1);
      const reserve = read(s.prompt.text, /value of up to ₹ ([\d,]+)/);
      const way = /\*\*(Go ahead alone|Go ahead with the partner|Do not start)/.exec(s.answer[3]!.text)![1]!;
      expect(way).toBe(c.loss! <= reserve ? 'Go ahead alone' : c.own! <= reserve ? 'Go ahead with the partner' : 'Do not start');
      seen.set(way, (seen.get(way) ?? 0) + 1);
    });
    expect(seen.size).toBe(3);
    for (const [w, n] of seen) expect(n, w).toBeGreaterThan(20);
  });
});
