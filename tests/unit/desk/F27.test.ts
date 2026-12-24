import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F27';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const L = 100_000;

describe('worked by hand from the printed figures', () => {
  it('three methods: assets of 315 lakh, other liabilities of 80, core of 40, bank 212', () => {
    expect(values(deskSheet(unit(1), 7))).toEqual({ gap: 235 * L, first: 176.25 * L, second: (315 - 78.75 - 80) * L, third: (275 - 68.75 - 80) * L, over: (212 - 156.25) * L });
  });
  it('a small manufacturer with expected sales of 225 lakh', () => {
    // Own funds of 28 lakh are above 5% of sales. Stocks 2.5 × 15, debtors 18.75, cash 4, creditors 11.25.
    expect(values(deskSheet(unit(2), 7))).toEqual({ need: 56.25 * L, turnover: 28.25 * L, assets: 60.25 * L, second: (60.25 * 0.75 - 11.25) * L });
  });
  it('commercial paper of 20 crore at 98 for 90 days', () => {
    const net = 19_60_00_000 - 2_60_000;
    expect(values(deskSheet(unit(3), 7))).toEqual({ net, paper: 20_00_00_000 - net, bank: net * 0.024, diff: Math.round(net * 0.024 - 42_60_000) });
  });
  it('an export order of $ 40,000', () => {
    const [loan, i1, pays] = [34_80_000 * 0.75, 26_10_000 * 0.0125, 34_60_000 * 0.98];
    expect(values(deskSheet(unit(4), 7))).toEqual({ loan, i1, pays, left: pays - loan - i1 });
  });
});

describe('the printed answers hold over many seeds', () => {
  it('three methods: sources add up to the current assets, and each method is stricter than the last', () => {
    sweep(unit(1), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Maximum/, l, c);
      const v = values(s);
      for (const c of [1, 2, 3]) expect(f(/^Bank finance/, c) + f(/^Long-term/, c)).toBe(v.gap);
      expect(v.first! > v.second! && v.second! > v.third!).toBe(true);
      expect(line(s, /^Maximum/, /^Current ratio/, 2)).toBe(1.33);
      expect(v.over).toBeGreaterThan(0);
    });
  });
  it('small unit: the method named gives the higher limit, and both occur', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const named = /The (turnover|second) method gives more/.exec(s.answer.map((a) => a.text).join('\n'))![1]!;
      expect(named === 'turnover').toBe(v.turnover! > v.second!);
      seen.add(named);
    });
    expect(seen.size).toBe(2);
  });
  it('paper: the cheaper source also has the lower yearly rate, and both occur', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const all = s.answer.map((a) => a.text).join('\n');
      const named = /\*\*The (paper|bank) is cheaper/.exec(all)![1]!;
      const [e, k] = [Number(/= \*\*([\d.]+)%\*\* a year/.exec(all)![1]), Number(/against ([\d.]+)%\./.exec(all)![1])];
      expect(named === 'paper').toBe(v.paper! < v.bank!);
      expect(named === 'paper').toBe(e < k);
      seen.add(named);
    });
    expect(seen.size).toBe(2);
  });
  it('export order: the table runs from the bill to what is left', () => {
    sweep(unit(4), (s) => {
      const f = (l: RegExp) => line(s, /^Money from the bill/, l, 1);
      expect(f(/^Bill/) - f(/Discount/)).toBe(f(/^Paid/));
      expect(f(/^Paid/) - f(/Packing/) - f(/Interest on it/)).toBe(f(/^Left/));
    });
  });
});
