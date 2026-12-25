import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V14';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V14.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (s: DeskSheet, x: RegExp) => Number(x.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const all = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('two limits: at its limit each side has a value of nil, and both kinds of offer occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [n, price, loan, cut, end, t1, t2, k2, offer] = [ask(s, / for (\d) years and/), ask(s, /buy it for ₹ ([\d,]+)/), ask(s, /loan at (\d+)%/), ask(s, /buy it (\d+)% cheaper/), ask(s, /sold for ₹ ([\d,]+)/), ask(s, /pays tax at (\d+)%\./) / 100, ask(s, /pays tax at (\d+)% and/) / 100, ask(s, /wants (\d+)% a year/), ask(s, /rent of ₹ ([\d,]+)/)];
      const k1 = loan * (1 - t1);
      const paid = price * (1 - cut / 100);
      const letting = -paid + total(all(n).map((y) => (c.low! - (c.low! - paid / n) * t2 + (y === n ? end * (1 - t2) : 0)) * pow(k2, y)));
      const owning = price - total(all(n).map((y) => ((price / n) * t1 + (y === n ? end * (1 - t1) : 0)) * pow(k1, y)));
      expect(Math.abs(letting)).toBeLessThan(0.0004 * price);
      expect(Math.abs(owning - total(all(n).map((y) => c.high! * (1 - t1) * pow(k1, y))))).toBeLessThan(0.0004 * price);
      expect(Math.abs(owning - total(all(n).map((y) => c.early! * pow(k1, y - 1) - c.early! * t1 * pow(k1, y))))).toBeLessThan(0.0004 * price);
      expect(c.early!).toBeLessThan(c.high! / (1 + k1 / 100));
      expect(c.high!).toBeGreaterThan(c.low!);
      expect(offer).toBeGreaterThan(c.low!);
      expect(s.answer[4]!.text.includes('**Lease, but')).toBe(offer < c.high!);
      seen.add(offer < c.high!);
    });
    expect(seen.size).toBe(2);
  });

  it('two limits: the common gain is split by the lessor’s limit without its discount, and a dear lessor is never named as a source', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [n, price, loan, cut, end, t1, t2, k2] = [ask(s, / for (\d) years and/), ask(s, /buy it for ₹ ([\d,]+)/), ask(s, /loan at (\d+)%/), ask(s, /buy it (\d+)% cheaper/), ask(s, /sold for ₹ ([\d,]+)/), ask(s, /pays tax at (\d+)%\./) / 100, ask(s, /pays tax at (\d+)% and/) / 100, ask(s, /wants (\d+)% a year/)];
      const limit = (paid: number) => (paid - total(all(n).map((y) => ((paid / n) * t2 + (y === n ? end * (1 - t2) : 0)) * pow(k2, y)))) / total(all(n).map((y) => pow(k2, y))) / (1 - t2);
      const [low, full] = [limit(price * (1 - cut / 100)), limit(price)];
      const text = s.answer[4]!.text;
      const said = (x: RegExp) => Number((x.exec(text)?.[1] ?? '0').replace(/,/g, ''));
      const slack = 0.0008 * price;
      expect(Math.abs(said(/price alone brings the lessor’s limit down by ₹ ([\d,]+)/) - (full - low))).toBeLessThan(slack);
      const [more, back] = [said(/ it down by another ₹ ([\d,]+)/), said(/ it up again by ₹ ([\d,]+)/)];
      expect(more === 0 || back === 0).toBe(true);
      expect(Math.abs(more - back - (c.high! - full))).toBeLessThan(slack);
      const same = t1 === t2 && Math.abs(loan * (1 - t1) - k2) < 1e-9;
      if (same) expect(more + back).toBe(0);
      seen.add(same ? 'same' : more > 0 ? 'more' : 'back');
    });
    expect([...seen].sort()).toEqual(['back', 'more', 'same']);
  });

  it('four plans: all have the same value, and dear money favours the balloon', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [price, end, rate, rise, small, own] = [ask(s, / for ₹ ([\d,]+) and lets/), ask(s, /sell it for ₹ ([\d,]+)/), ask(s, /wants (\d+)% a year/), ask(s, /each rent is (\d+)% above/), ask(s, /Ballooned:\*\* ₹ ([\d,]+)/), ask(s, /borrow at (\d+)%/)];
      const pv = (r: readonly number[], pct: number, early = 0) => total(r.map((x, i) => x * pow(pct, i + 1 - early)));
      const plans = [all(4).map(() => c.level!), all(4).map((y) => c.first! * (1 + rise / 100) ** (y - 1)), [small, small, small, c.big!]];
      for (const p of plans) expect(Math.abs(pv(p, rate) + end * pow(rate, 4) - price)).toBeLessThan(0.0004 * price);
      expect(Math.abs(pv(all(4).map(() => c.early!), rate, 1) + end * pow(rate, 4) - price)).toBeLessThan(0.0004 * price);
      const late = pv(plans[2]!, own) < pv(plans[0]!, own);
      expect(late).toBe(own > rate);
      expect(s.answer[4]!.text.includes('**Take the ballooned')).toBe(late);
      seen.add(late);
    });
    expect(seen.size).toBe(2);
  });

  it('leveraged lease: the lowest rent gives just the wanted return on own money', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [price, rent, share, lend, end, tax, want] = [ask(s, / for ₹ ([\d,]+) and to let/), ask(s, /years at ₹ ([\d,]+) a year/), ask(s, /lends (\d+)%/) / 100, ask(s, /price at (\d+)% a year/), ask(s, /asset for ₹ ([\d,]+) at the end/), ask(s, /tax rate is (\d+)%/) / 100, ask(s, /wants (\d+)% a year/)];
      const npv = (r: number) => {
        let owed = price * share;
        let v = -price * (1 - share);
        for (const y of all(4)) {
          const i = (owed * lend) / 100;
          owed += i - c.inst!;
          v += (r - c.inst! - (r - i - price / 4) * tax + (y === 4 ? end * (1 - tax) : 0)) * pow(want, y);
        }
        expect(Math.abs(owed)).toBeLessThan(0.0004 * price);
        return v;
      };
      expect(Math.abs(Math.abs(npv(rent)) - c.npv!)).toBeLessThan(0.0004 * price);
      expect(Math.abs(npv(c.low!))).toBeLessThan(0.0004 * price);
      expect(s.answer[4]!.text.includes('**Go ahead')).toBe(npv(rent) > 0);
      seen.add(npv(rent) > 0);
    });
    expect(seen.size).toBe(2);
  });

  it('remarks: verdicts are mixed over the seeds, and the small sums hold', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect([...verdicts].sort()).toEqual(['Partly right', 'Right', 'Wrong', 'Wrong, as a rule']);
    expect(1 - 0.4 / 1.09).toBeCloseTo(0.63, 2);
    expect(total(all(5).map((y) => 28 * pow(12.4, y)))).toBeCloseTo(100, 0);
    const a5 = total(all(5).map((y) => pow(15, y)));
    expect(15_00_000 / a5).toBeCloseTo(4_47_467, -2);
    expect((15_00_000 - 3_00_000 * pow(15, 5)) / a5).toBeCloseTo(4_02_971, -2);
  });
});
