import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V13';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V13.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const ask = (s: DeskSheet, x: RegExp) => Number(x.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const all = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('worked by hand from the printed figures', () => {
  it('lease or loan at two rates: exact factors give the same costs, and both answers occur', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [price, loan, sale, care, rent, tax, rate] = [ask(s, /price is ₹ ([\d,]+)/), ask(s, /of it at (\d+)%/), ask(s, /sold for ₹ ([\d,]+)/), ask(s, /Repairs cost ₹ ([\d,]+)/), ask(s, /rent is ₹ ([\d,]+)/), ask(s, /tax rate is (\d+)%/) / 100, ask(s, /discounts at (\d+)%/)];
      const cost = (r: number) => {
        let owed = price;
        let pv = 0;
        for (const y of all(4)) {
          const interest = (owed * loan) / 100;
          owed += interest - c.inst!;
          pv += (c.inst! + care - tax * (interest + care + price / 4) - (y === 4 ? sale * (1 - tax) : 0)) * pow(r, y);
        }
        return pv;
      };
      const lease = (r: number) => all(4).reduce((p, y) => p + rent * (1 - tax) * pow(r, y), 0);
      const own = loan * (1 - tax);
      expect(Math.abs(cost(rate) - c.buy!)).toBeLessThan(0.0003 * price);
      expect(Math.abs(cost(own) - c.short!)).toBeLessThan(0.0003 * price);
      expect(Math.abs(lease(rate) - c.lease!)).toBeLessThan(0.0003 * price);
      const t = s.answer[4]!.text;
      expect(t.includes('**Lease the')).toBe(cost(own) > lease(own));
      expect(t.includes('Here the rate decides')).toBe(cost(own) > lease(own) !== cost(rate) > lease(rate));
      seen.add(`${t.includes('**Lease the')} ${t.includes('Here the rate decides')}`);
    });
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('net advantage: the sheet adds up, and the new offer turns the answer at times', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const t = s.answer[1]!.tables![0]!.rows.map((r) => Number(r[2]!.replace(/[(),*]/g, '')) * (r[2]!.includes('(') ? -1 : 1));
      expect(t.slice(0, 6).reduce((a, b) => a + b, 0)).toBe(t[6]);
      expect(Math.abs(t[6]!)).toBe(values(s).nal);
      const [loan, tax, n] = [ask(s, /full price at (\d+)%/), ask(s, /tax rate is (\d+)%/), ask(s, /lease it for (\d) years/)];
      const [price, k] = [t[0]!, ask(s, /capital is (\d+)%/)];
      const interest = all(n).reduce((p, y) => p + price * (1 - (y - 1) / n) * (loan / 100) * (tax / 100) * pow(k, y), 0);
      expect(Math.abs(interest - values(s).interest!)).toBeLessThan(0.0005 * price);
      seen.add(`${t[6]! > 0} ${s.answer[4]!.text.includes('**Take the lease')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('selling price: owning costs as much as the lease at the price found', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [price, loan, d, fee, rent, tax] = [ask(s, /costs ₹ ([\d,]+)/), ask(s, /this sum at (\d+)%/), ask(s, /For tax, (\d+)%/) / 100, ask(s, /commission of (\d+)%/) / 100, ask(s, /rents of ₹ ([\d,]+)/), ask(s, /Tax at (\d+)%/) / 100];
      const k = loan * (1 - tax);
      const own = (sale: number) => {
        const book = price * (1 - d) ** 3;
        const net = sale * (1 - fee);
        return price - all(3).reduce((p, y) => p + price * (1 - d) ** (y - 1) * d * tax * pow(k, y), 0) - (net - tax * (net - book)) * pow(k, 3);
      };
      const lease = all(3).reduce((p, y) => p + rent * pow(k, y - 1) - rent * tax * pow(k, y), 0);
      expect(Math.abs(own(ask(s, /sold for ₹ ([\d,]+)/)) - c.own!)).toBeLessThan(0.0003 * price);
      expect(Math.abs(lease - c.lease!)).toBeLessThan(0.0003 * price);
      expect(Math.abs(own(c.same!) - lease)).toBeLessThan(0.0005 * price);
      seen.add(/\*\*(Buy|Lease|Better lease)/.exec(s.answer[5]!.text)![1]!);
    });
    expect([...seen].sort()).toEqual(['Better lease', 'Buy', 'Lease']);
  });

  it('remarks: verdicts are mixed over the seeds, and the small sums hold', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect([...verdicts].sort()).toEqual(['Partly right', 'Right', 'Wrong', 'Wrong, as a rule']);
    expect(all(5).reduce((p, y) => p + 1_80_000 * pow(9, y), 0) / 1_00_000).toBeCloseTo(7, 1);
    expect(1_00_000 * pow(9, 5)).toBeCloseTo(65_000, -3);
  });
});
