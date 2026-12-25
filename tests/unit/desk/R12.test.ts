import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R12';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R12.d4'], noAccounts: units.map((u) => u.id) });

const at = (s: DeskSheet, re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
const answer = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');

describe('worked by hand from the printed figures', () => {
  it('loan: exact all-in cost and present value, and the advice follows cost, risk and income', () => {
    const advice = new Set<string>();
    sweep(units[0]!, (s) => {
      const v = values(s);
      const [loan, i, fee, home, spot] = [at(s, /loan of \$ (\d+)/), at(s, /years at (\d+)%/), at(s, /fee of (\d+)%/), at(s, /repayment costs (\d+)%/), at(s, /dollar costs ₹ (\d+) today/)];
      const rates = /expects ₹ (\d+), ₹ (\d+) and ₹ (\d+)/.exec(s.prompt.text)!.slice(1).map(Number);
      const pay = rates.map((x, k) => 10 * x * (loan / 3 + ((loan * (3 - k)) / 3) * (i / 100)));
      const pv = (r: number) => pay.reduce((a, x, k) => a + x / (1 + r / 100) ** (k + 1), 0);
      const received = 10 * loan * spot * (1 - fee / 100);
      expect(v.received).toBeCloseTo(received, 6);
      expect(Math.abs(v.worth! / pv(home) - 1)).toBeLessThan(0.001);
      let [low, high] = [0, 40];
      for (let k = 0; k < 50; k++) { const m = (low + high) / 2; if (pv(m) > received) low = m; else high = m; }
      expect(Math.abs(v.cost! / 100 - low)).toBeLessThan(0.06);
      const [cheaper, safe] = [v.worth! < received, v.bad! < received];
      const dollars = s.prompt.text.includes('paid in dollars');
      const take = cheaper && (dollars || safe);
      expect(answer(s).includes('Take the dollar loan')).toBe(take);
      advice.add(`${take}`);
    });
    expect(advice.size).toBe(2);
  });

  it('receipts: the money adds up, and the limit is met or broken', () => {
    const over = new Set<boolean>();
    sweep(units[1]!, (s) => {
      const v = values(s);
      expect((v.receipts! * v.price! * (100 - at(s, /costs are (\d+)%/))) / 1e5).toBeCloseTo(at(s, /needs \$ ([\d.]+)/), 6);
      const [old, held, limit] = [at(s, /has ([\d,]+) lakh/), at(s, /hold (\d+)%\. In/), at(s, /up to (\d+)%/)];
      const part = ((old * held) / 100 + v.fresh!) / (old + v.fresh!);
      expect(Math.abs(part * 10_000 - v.part!)).toBeLessThan(0.51);
      over.add(part * 100 > limit);
      expect(answer(s).includes('not possible in this size')).toBe(part * 100 > limit);
      const most = /At most ([\d,]+) lakh/.exec(answer(s));
      if (most) {
        const y = Number(most[1]!.replace(/,/g, '')) * at(s, /stands for (\d+)/);
        expect(((old * held) / 100 + y) / (old + y)).toBeLessThanOrEqual(limit / 100);
      }
    });
    expect(over.size).toBe(2);
  });

  it('convertible bond: shares at market less the money lent, and dollars dearer by the day of repayment', () => {
    sweep(units[2]!, (s) => {
      const v = values(s);
      const [size, spot, later, good, conv] = [at(s, /needs \$ (\d+)/), at(s, /rate of ₹ (\d+)/), at(s, /a dollar costs ₹ (\d+)\. What/), at(s, /years the share stands at ₹ ([\d,]+)/), at(s, /end, at ₹ ([\d,]+)/)];
      expect(v.fresh! * conv).toBeCloseTo(size * spot * 10, 6);
      expect(v.fresh! * good - size * spot * 10).toBeCloseTo(v.given!, 6);
      expect(size * 10 * later - size * 10 * spot).toBe(v.extra);
    });
  });
});
