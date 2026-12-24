import { describe, expect, it } from 'vitest';
import { cashPriceOf, hireSchedule, hireTrading, instalmentsFor, interestByOutstanding } from '@/engine/accounting/hirePurchase';

describe('hire purchase', () => {
  it('splits each instalment into interest and cash price', () => {
    // ₹ 3,00,000 owed at 10%, cleared in three parts of ₹ 1,00,000.
    const parts = [100_000, 100_000, 100_000];
    const pay = instalmentsFor(parts, 10);
    expect(pay).toEqual([130_000, 120_000, 110_000]);
    const lines = hireSchedule(300_000, 10, pay);
    expect(lines.map((l) => l.interest)).toEqual([30_000, 20_000, 10_000]);
    expect(lines.map((l) => l.principal)).toEqual(parts);
    expect(lines.at(-1)?.close).toBe(0);
  });

  it('works the cash price back from the instalments', () => {
    expect(cashPriceOf([130_000, 120_000, 110_000], 10)).toBeCloseTo(300_000, 6);
    // Two equal instalments of ₹ 1,21,000 at 10%: 1,10,000 + 1,00,000.
    expect(cashPriceOf([121_000, 121_000], 10)).toBeCloseTo(210_000, 6);
  });

  it('shares interest by the price outstanding, which is the sum of the digits for equal instalments', () => {
    expect(interestByOutstanding(7000, [20_000, 10_000, 10_000])).toEqual([4000, 2000, 1000]);
    expect(interestByOutstanding(7000, [10_000, 10_000, 10_000, 10_000])).toEqual([2800, 2100, 1400, 700]);
  });

  it('finds the profit on goods sold on hire purchase', () => {
    // Cost plus 25%. Instalments due in the year: 5,60,000 + 30,000 − 20,000 = 5,70,000, which cost 4,56,000.
    const y = hireTrading({ markUp: 25, openHire: 250_000, openDue: 20_000, closeDue: 30_000, sent: 600_000, cash: 560_000, takenNotDue: 15_000, takenDue: 0, value: 9000, expenses: 0 });
    expect([y.matured, y.closeHire, y.loss]).toEqual([570_000, 265_000, 6000]);
    // Goods taken back had cost 12,000 and are worth 9,000.
    expect(y.profit).toBe(570_000 - 456_000 - 12_000 + 9000);
  });

  it('counts instalments that were due on goods taken back', () => {
    const y = hireTrading({ markUp: 50, openHire: 0, openDue: 0, closeDue: 0, sent: 90_000, cash: 30_000, takenNotDue: 15_000, takenDue: 6000, value: 12_000, expenses: 1000 });
    expect([y.matured, y.closeHire, y.loss]).toEqual([36_000, 39_000, 9000]);
    // Income due 36,000 less what was never paid 6,000, less cost of goods gone (90,000 − 39,000) ÷ 1.5, plus goods back, less expenses.
    expect(y.profit).toBe(36_000 - 6000 - 34_000 + 12_000 - 1000);
  });
});
