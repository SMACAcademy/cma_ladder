import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F26';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
it('the cash budget with its loan is a whole exam question', () => expect(units.map((u) => u.marks ?? 7)).toEqual([7, 7, 14]));
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('lots of cash: 28,80,000 a year at 8% and ₹ 200 a sale', () => {
    // Now: 4 × 200 + 3,60,000 × 8%. Lots of 1,20,000: 24 × 200 + 60,000 × 8%.
    expect(values(deskSheet(unit(1), 7))).toEqual({ now: 29_600, lot: 120_000, best: 9600, saved: 20_000, online: 60_000 });
  });
  it('six days between limits of 50,000 and 1,40,000', () => {
    const v = values(deskSheet(unit(2), 7));
    expect(30_000 ** 3).toBeCloseTo((3 * 600 * ((2 * 6000 ** 2) / 3)) / (4 * 0.0004), -3);
    // Tuesday: 80,000 − 17,000 − 21,000 = 42,000, below the limit. Thursday: 80,000 + 39,000 + 21,000 = 1,40,000.
    expect(v).toEqual({ gap: 30_000, back: 80_000, upper: 140_000, buy: 60_000, close: 80_000 - 7000 });
  });
  it('a budget with a loan of 1,40,000', () => {
    const v = values(deskSheet(unit(3), 7));
    const april = 47_000 + 415_000 - 570_000 + 140_000;
    const may = april + 450_000 - 350_000 - 100_000 * 1.02;
    expect(v).toEqual({ loan: 140_000, repaid: 100_000, may, june: may + 525_000 - 335_000 - 40_000 * 1.03, interest: 3200 });
  });
});

describe('the printed answers hold over many seeds', () => {
  it('lots of cash: both columns add up, and the two costs are equal at the economic lot', () => {
    sweep(unit(1), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Yearly cost of holding/, l, c);
      for (const c of [1, 2]) expect(f(/^Cost of the sales/, c) + f(/^Interest given up/, c)).toBe(f(/^Yearly cost/, c));
      expect(f(/^Cost of the sales/, 2)).toBe(f(/^Interest given up/, 2));
    });
  });
  it('six days: every balance follows from the one before', () => {
    sweep(unit(2), (s) => {
      const v = values(s);
      const cell = (x: string) => (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[^\d]/g, ''));
      let cash = v.back!;
      for (const [, flow, before, trade, close] of s.answer[1]!.tables![0]!.rows as string[][]) {
        expect(cell(before!)).toBe(cash + cell(flow!));
        cash = cell(close!);
        const b = cell(before!);
        expect(/^Buy/.test(trade!)).toBe(b >= v.upper!);
        expect(cash).toBe(trade === 'None' ? b : v.back!);
      }
      expect(cash).toBe(v.close);
    });
  });
  it('budget: each month closes at or above the minimum, and the loan is repaid in full', () => {
    sweep(unit(3), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Cash budget/, l, c);
      const min = Number(/below ₹ ([\d,]+)/.exec(s.conventions!.join(' '))![1]!.replace(/,/g, ''));
      for (const c of [1, 2, 3]) expect(f(/^Closing/, c)).toBeGreaterThanOrEqual(min);
      expect(f(/^Less: Loan repaid/, 2) + f(/^Less: Loan repaid/, 3)).toBe(f(/^Add: Loan/, 1));
      // One more multiple in May would have broken the minimum.
      expect(f(/^Closing/, 2) - 10_200).toBeLessThan(min);
      expect(f(/^Opening/, 2)).toBe(f(/^Closing/, 1));
    });
  });
});
