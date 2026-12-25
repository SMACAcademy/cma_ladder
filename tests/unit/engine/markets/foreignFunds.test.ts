import { describe, expect, it } from 'vitest';
import { allInCost, averageLife, breakEvenRate, evenRepayment, homeFlows, newShareCost, receiptIssue } from '@/engine/markets/foreignFunds';

describe('money raised abroad', () => {
  it('a loan of two years with a fee and a dearer dollar', () => {
    const loan = { received: 9.9, paid: [0.6, 10.6], rates: [90, 92, 94] };
    const h = homeFlows(loan);
    expect(h.received).toBeCloseTo(891, 9);
    expect(h.paid.map((x) => Math.round(x * 10) / 10)).toEqual([55.2, 996.4]);
    const r = allInCost(loan)! / 100;
    expect(55.2 / (1 + r) + 996.4 / (1 + r) ** 2).toBeCloseTo(891, 6);
    expect(allInCost({ received: 10, paid: [5], rates: [90, 90] })).toBeNull();
  });
  it('a constant fall of the home currency: the two rates multiply', () => {
    expect(allInCost({ received: 100, paid: [6, 6, 106], rates: [100, 102, 104.04, 106.1208] })!).toBeCloseTo(8.12, 6);
  });
  it('even repayments and average life', () => {
    expect(evenRepayment(90, 10, 3)).toEqual([39, 36, 33]);
    expect(averageLife([30, 30, 30])).toBe(2);
    expect(averageLife([0, 0, 0, 50, 50])).toBe(4.5);
  });
  it('break-even rate', () => {
    expect(90 * 1.09 / breakEvenRate(90, 9, 6)).toBeCloseTo(1.06, 9);
  });
  it('receipts', () => {
    const x = receiptIssue({ net: 30, costPct: 4, share: 625, discountPct: 10, sharesEach: 2, spot: 90 });
    expect(x).toEqual({ gross: 31.25, price: 12.5, receipts: 2.5, shares: 5 });
    expect(newShareCost(27, 562.5, 4, 8)).toBeCloseTo(13, 9);
  });
});
