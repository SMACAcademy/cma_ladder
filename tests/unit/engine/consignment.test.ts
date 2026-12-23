import { describe, expect, it } from 'vitest';
import { commission, consignmentResult, invoicePrice, loadingIn, unitCostInGodown, unitCostInTransit } from '@/engine/accounting/consignment';

describe('consignment', () => {
  it('25% on cost and 20% on the invoice price are the same loading', () => {
    expect(invoicePrice(80000, 25, 'cost')).toBe(100000);
    expect(invoicePrice(80000, 20, 'invoice')).toBe(100000);
    expect(loadingIn(100000, 25, 'cost')).toBeCloseTo(20000, 9);
    expect(loadingIn(100000, 20, 'invoice')).toBeCloseTo(20000, 9);
    // Whole rupees come out whole: a learner who enters 13,000 must not be compared with 12,999.999…
    for (let rupees = 50000; rupees <= 280000; rupees += 1000) {
      for (const pct of [20, 25, 40, 50]) expect(loadingIn(invoicePrice(rupees, pct, 'cost'), pct, 'cost')).toBe((rupees * pct) / 100);
      for (const pct of [10, 20, 25]) expect(loadingIn(rupees, pct, 'invoice')).toBe((rupees * pct) / 100);
    }
  });

  it('adds ordinary, del credere and overriding commission', () => {
    // 5% + 2% of 1,20,000 = 8,400; 10% of the 20,000 above 1,00,000 = 2,000
    expect(commission({ sales: 120000, ordinaryPct: 5, delCrederePct: 2, overriding: { pct: 10, above: 100000 } })).toBe(10400);
    expect(commission({ sales: 90000, ordinaryPct: 5, overriding: { pct: 10, above: 100000 } })).toBe(4500);
  });

  it('values goods in transit and in the godown', () => {
    // 1,000 at 50 with 2,000 freight: 52. 100 lost: 900 × 52 = 46,800; + 1,800 = 48,600; 900 − 90 = 810 good units at 60
    const lot = { units: 1000, unitCost: 50, consignorExpenses: 2000, consigneeInward: 1800, lostInTransit: 100, normalLoss: 90 };
    expect(unitCostInTransit(lot)).toBe(52);
    expect(unitCostInGodown(lot)).toBe(60);
  });

  it('finds the profit, by hand', () => {
    // Sales 600 × 80 = 48,000; stock 210 × 60 = 12,600; loss 5,200; debits 50,000 + 2,000 + 1,800 + 1,000 + 2,400 = 57,200
    const r = consignmentResult({ units: 1000, unitCost: 50, consignorExpenses: 2000, consigneeInward: 1800, lostInTransit: 100, normalLoss: 90, unitsSold: 600, sales: 48000, consigneeSelling: 1000, commission: 2400 });
    expect(r).toEqual({ unsold: 210, stock: 12600, transitLoss: 5200, profit: 8600 });
  });

  it('refuses to sell more than there is', () => {
    expect(() => consignmentResult({ units: 10, unitCost: 5, consignorExpenses: 0, unitsSold: 11, sales: 100, commission: 0 })).toThrow(RangeError);
  });
});
