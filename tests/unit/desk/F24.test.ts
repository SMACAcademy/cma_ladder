import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F24';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('three policies at 75% variable cost and 20%', () => {
    const v = values(deskSheet(unit(1), 7));
    // Present: 48 lakh, 30 days. A: 60 lakh, 45 days. B: 66 lakh, 60 days. Fixed costs 6 lakh.
    const left = (sales: number, share: number, bad: number, chase: number) => sales * 0.25 - sales * bad - chase - 0.2 * share * (sales * 0.75 + 600_000);
    expect(v.invP).toBe(4_200_000 / 12);
    expect(v.invB).toBe(5_550_000 / 6);
    expect(v.leftP).toBeCloseTo(left(4_800_000, 1 / 12, 0.01, 30_000), 5);
    expect(v.leftA).toBeCloseTo(left(6_000_000, 1 / 8, 0.015, 50_000), 5);
    expect(v.leftB).toBeCloseTo(left(6_600_000, 1 / 6, 0.03, 90_000), 5);
  });
  it('a factor: sales of 1,68,00,000 for 75 days', () => {
    const v = values(deskSheet(unit(2), 7));
    expect(v).toEqual({ debtors: 3_500_000, money: 420_000, own: 420_000 + 336_000 + 80_000, without: 420_000 + 420_000 + 84_000, with: 210_000 + 420_000 + 84_000 + 336_000 });
  });
  it('suppliers: 30,000 a day, 1.5% off', () => {
    const v = values(deskSheet(unit(3), 7));
    const loan = 40 * 30_000 - 10 * 29_550;
    expect(v).toEqual({ late: 1_200_000, early: 295_500, loan, interest: loan * 0.16, result: 162_000 - loan * 0.16 });
  });
});

describe('the printed answers hold over many seeds', () => {
  it('policies: the one advised leaves the most', () => {
    const best = new Set<string>();
    sweep(unit(1), (s) => {
      const left = [1, 2, 3].map((c) => line(s, /^Comparison/, /^Left before/, c));
      const named = /The best choice is \*\*(.+?)\*\*/.exec(s.answer.map((a) => a.text).join('\n'))![1]!;
      expect(left[['the present policy', 'Policy A', 'Policy B'].indexOf(named)]).toBe(Math.max(...left));
      best.add(named);
    });
    expect(best.size).toBe(3);
  });
  it('factor: columns add up, and the choice is the cheapest', () => {
    sweep(unit(2), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Yearly cost of three/, l, c);
      const totals = [1, 2, 3].map((c) => f(/^Yearly/, c));
      for (const c of [1, 2, 3]) expect([/^Commission/, /^Interest to/, /^Interest on/, /^Bad/, /^Credit/].reduce((sum, l) => sum + f(l, c), 0)).toBe(totals[c - 1]);
      const named = /The cheapest is \*\*(.+?)\*\*/.exec(s.answer.map((a) => a.text).join('\n'))![1]!;
      expect(totals[['the present system', 'the contract without recourse', 'the contract with recourse'].indexOf(named)]).toBe(Math.min(...totals));
    });
  });
  it('suppliers: gains and losses both occur, and agree with the two rates', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const all = s.answer.map((a) => a.text).join('\n');
      const [rate, bank] = [Number(/= \*\*([\d.]+)%/.exec(all)![1]), Number(/against (\d+)% at the bank/.exec(all)![1])];
      seen.add(rate > bank);
      expect(/should take the discount/.test(all)).toBe(rate > bank);
    });
    expect(seen.size).toBe(2);
  });
});
