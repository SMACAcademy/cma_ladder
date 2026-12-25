import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V27';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V27.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));
const num = (s: string | undefined) => Number(s!.replace(/[^\d.]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('a year with an ETF: the gap has two causes, and dealers act both ways', () => {
    const ways = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const [[i0, n0, p0], [i1, n1, p1]] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num)) as [[number, number, number], [number, number, number]];
      const mine = read(t, /bought ([\d,]+) units/);
      // What the fund lost against the index, plus what the two gaps on the exchange cost or brought.
      const lag = mine * (n0 * (i1 / i0) - n1);
      const gaps = mine * ((p0 - n0) * (i1 / i0) - (p1 - n1));
      expect(lag + gaps).toBeCloseTo(c.behind!, 3);
      const lot = read(t, /lots of ([\d,]+), called/);
      expect(c.cash! + read(t, /worth ₹ ([\d,]+) on that day/)).toBeCloseTo(lot * n1, 4);
      expect(c.cash! / (lot * n1)).toBeLessThan(0.025);
      expect(c.gain!).toBeLessThan(lot * read(t, /gap for (\d+) lots/) * Math.abs(p1 - n1));
      ways.add(p1 > n1);
    });
    expect(ways.size).toBe(2);
  });

  it('a purchase by a REIT: money raised equals money spent, and both verdicts occur', () => {
    const better = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const [value, gross, cash, n, buy, loan, issue] = [/puts them at ₹ ([\d,]+)/, /Loans come to ₹ ([\d,]+)/, /holds ₹ ([\d,]+)/, /are (\d+) crore units/, /for ₹ ([\d,]+) crore\. Two/, /to pay ₹ ([\d,]+)/, /new units at ₹ (\d+)/].map((re) => read(t, re)) as [number, number, number, number, number, number, number];
      expect(c.fresh! * issue + loan).toBeCloseTo(buy, 6);
      expect((gross - cash + c.most!) / (value + buy)).toBeCloseTo(0.49, 9);
      expect(c.nav! * n + gross - cash).toBeCloseTo(value, 6);
      const text = s.answer.map((a) => a.text).join('\n');
      // All holders together own the assets less the debts, at the NAV after the purchase.
      const nav1 = Number(/\*\*₹ ([\d.]+)\*\*\. It falls/.exec(text)![1]);
      expect(Math.abs(nav1 * (n + c.fresh!) - (value + buy - gross + cash - loan))).toBeLessThan(0.006 * (n + c.fresh!));
      const up = c.paid1! / (n + c.fresh!) > c.paid0! / n;
      expect(text.includes('For the plan')).toBe(up);
      better.add(up);
    });
    expect(better.size).toBe(2);
  });
});
