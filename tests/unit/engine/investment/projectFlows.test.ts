import { describe, expect, it } from 'vitest';
import { MACRS, cashOfSale, leftForTax, macrsCharges, workingCapitalFlows, worthToday, yearlyTax } from '@/engine/investment/projectFlows';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('flows of a project', () => {
  it('working capital follows the sales of the coming year and comes back at the end', () => {
    expect(workingCapitalFlows([500, 800, 600], 20)).toEqual([-100, -60, 40, 120]);
    expect(workingCapitalFlows([500, 800, 600], 20, 80)).toEqual([-100, -60, 40, 96]);
    expect(add(workingCapitalFlows([300, 700, 900, 100], 15))).toBeCloseTo(0, 9);
  });
  it('a loss saves tax at once, or waits for a profit', () => {
    expect(yearlyTax([-100, 60, 90], 30, 'at once')).toEqual([-30, 18, 27]);
    expect(yearlyTax([-100, 60, 90], 30, 'wait')).toEqual([0, 0, 15]);
    // A second loss joins the first.
    expect(yearlyTax([-50, 20, -10, 100], 25, 'wait')).toEqual([0, 0, 0, 15]);
  });
  it('MACRS writes off the whole cost, and half a year in the year of sale', () => {
    for (const p of [MACRS[3], MACRS[5]]) expect(add(p)).toBeCloseTo(100, 9);
    // 5-year class: 40% on the falling value, half a year first, then equal amounts once they are larger.
    const byHand: number[] = [];
    let left = 100;
    let years = 5.5;
    for (const share of [0.5, 1, 1, 1, 1, 0.5]) {
      const charge = share === 0.5 && byHand.length > 0 ? left : Math.max(left * 0.4 * share, (left / years) * (byHand.length === 0 ? 0 : 1));
      byHand.push(charge);
      left -= charge;
      years -= 1;
    }
    byHand.forEach((x, i) => expect(x).toBeCloseTo(MACRS[5][i]!, 2));
    expect(macrsCharges(1000, MACRS[5], 3)).toEqual([200, 320, 96]);
    expect(leftForTax(1000, macrsCharges(1000, MACRS[5], 3))).toBe(384);
    expect(leftForTax(1000, macrsCharges(1000, MACRS[3]))).toBeCloseTo(0, 9);
  });
  it('a sale and a present value', () => {
    expect(cashOfSale(500, 384, 25)).toBe(471);
    expect(cashOfSale(300, 384, 25)).toBe(321);
    expect(worthToday([-100, 50, 60], [0.9, 0.8])).toBeCloseTo(-7, 9);
  });
});
