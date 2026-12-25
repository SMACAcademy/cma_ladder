import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V15';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V15.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (s: DeskSheet, x: RegExp) => Number(x.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const all = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('sale and lease back: gain by exact factors, both limits, and advice on either side', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [price, n, rent, debt, book, endS] = [ask(s, / for ₹ ([\d,]+) and to lease/), ask(s, /back for (\d) years/), ask(s, /years at ₹ ([\d,]+)/), ask(s, /A loan of ₹ ([\d,]+)/), ask(s, /for tax is ₹ ([\d,]+)/), ask(s, /then be sold for ₹ ([\d,]+)/)];
      const [t1, loan, t2, k2, endB] = [ask(s, /pays tax at (\d+)% and could/) / 100, ask(s, /borrow at (\d+)%/), ask(s, /pays tax at (\d+)% and wants/) / 100, ask(s, /wants (\d+)% a year/), ask(s, /for ₹ ([\d,]+) at the end\./)];
      const k1 = loan * (1 - t1);
      expect(c.left!).toBeCloseTo(price - (price - book) * t1 - debt, 0);
      const gain = (r: number) => price - (price - book) * t1 - total(all(n).map((y) => (r * (1 - t1) + (book / n) * t1 + (y === n ? endS * (1 - t1) : 0)) * pow(k1, y)));
      expect(Math.abs(Math.abs(gain(rent)) - c.gain!)).toBeLessThan(0.0004 * price);
      expect(Math.abs(gain(c.high!))).toBeLessThan(0.0004 * price);
      const buyer = -price + total(all(n).map((y) => (c.low! * (1 - t2) + (book / n) * t2 + (y === n ? endB * (1 - t2) : 0)) * pow(k2, y)));
      expect(Math.abs(buyer)).toBeLessThan(0.0004 * price);
      expect(rent).toBeGreaterThan(c.low!);
      expect(s.answer[4]!.text.includes('**Accept, but')).toBe(rent < c.high!);
      seen.add(rent < c.high!);
    });
    expect(seen.size).toBe(2);
  });

  it('dollars or rupees: full rent, ask and both leases after tax', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [net, held, home, bid, sell, up, tax, loan] = [ask(s, /receive US \$ ([\d,]+)/), ask(s, /hold back (\d+)%/) / 100, ask(s, /asks ₹ ([\d,]+)/), ask(s, /bid (\d+\.\d\d)/), ask(s, /ask (\d+\.\d\d)/), ask(s, /rise by (\d+)% a year/), ask(s, /is (\d+)%, and its loans/) / 100, ask(s, /loans cost (\d+)%/)];
      expect(bid).toBeLessThan(sell);
      const k = loan * (1 - tax);
      const full = net / (1 - held);
      expect(full - full * held).toBeCloseTo(net, 6);
      const dollar = total(all(3).map((y) => full * sell * (1 + up / 100) ** y * (1 - tax) * pow(k, y)));
      expect(Math.abs(dollar / c.dollar! - 1)).toBeLessThan(0.0005);
      expect(Math.abs((home * (1 - tax) * total(all(3).map((y) => pow(k, y)))) / c.home! - 1)).toBeLessThan(0.0002);
      expect(c.gap!).toBe(Math.abs(c.home! - c.dollar!));
      expect(c.still!).toBeLessThan(c.dollar!);
      expect(s.answer[4]!.text.includes('**Take the dollar lease')).toBe(c.dollar! < c.home!);
      seen.add(c.dollar! < c.home!);
    });
    expect(seen.size).toBe(2);
  });

  it('remarks: verdicts are mixed over the seeds, and the small sums hold', () => {
    const verdicts = new Set<string>();
    sweep(unit(3), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect([...verdicts].sort()).toEqual(['Partly right', 'Right', 'Wrong', 'Wrong, as a rule']);
    expect(total(all(5).map((y) => 28 * pow(12.4, y)))).toBeCloseTo(100, 0);
    expect(1.11 / 1.06).toBeCloseTo(1.047, 3);
    expect(1.06 * 1.06 - 1).toBeCloseTo(0.124, 3);
  });
});
