import { describe, expect, it } from 'vitest';
import { balanceSheet, closingSurplus, commissionAfterItself, isCurrent, loanSplit, profitAndLoss, remunerationLimits, section198Profit, separateItemLimit, settleTax } from '@/engine/accounting/scheduleThree';

describe('Schedule III', () => {
  it('runs from revenue to the profit for the period', () => {
    const x = profitAndLoss({ revenue: 900, otherIncome: 20, materials: 400, purchases: 50, change: -30, employees: 120, finance: 25, depreciation: 40, other: 75, exceptional: 30, extraordinary: -10, currentTax: 55, earlierTax: -5, deferredTax: 6 });
    // Expenses 710 - 30 = 680; 920 - 680 = 240; 240 - 30 = 210; 210 + 10 = 220; tax 56.
    expect(x).toEqual({ totalIncome: 920, totalExpenses: 680, beforeExceptional: 240, beforeExtraordinary: 210, beforeTax: 220, tax: 56, profit: 164 });
  });

  it('shows an item above 1% of revenue or one lakh, whichever is higher', () => {
    expect(separateItemLimit(60_00_000)).toBe(1_00_000);
    expect(separateItemLimit(3_00_00_000)).toBe(3_00_000);
  });

  it('settles tax: the charge is measured from the provision, the payment from the tax paid', () => {
    expect(settleTax({ provision: 800, assessed: 860, paid: 750 })).toEqual({ short: 60, payable: 110 });
    expect(settleTax({ provision: 800, assessed: 770, paid: 790 })).toEqual({ short: -30, payable: -20 });
  });

  it('limits managerial remuneration', () => {
    expect(remunerationLimits(1000, 1)).toEqual({ managers: 50, others: 10, total: 110 });
    expect(remunerationLimits(1000, 3)).toEqual({ managers: 100, others: 10, total: 110 });
    expect(remunerationLimits(1000, 0)).toEqual({ managers: 0, others: 30, total: 110 });
    expect(section198Profit({ afterTax: 600, tax: 200, remuneration: 90, voluntary: 10, aboveCost: 40 })).toBe(860);
    const c = commissionAfterItself(2100, 5);
    expect(c).toBe(100);
    expect(c).toBeCloseTo((2100 - c) * 0.05, 9);
  });

  it('adds up a Balance Sheet and names the gap', () => {
    const x = balanceSheet({ equity: [500, 120], applicationMoney: 10, nonCurrentLiabilities: [200], currentLiabilities: [40, 60], nonCurrentAssets: [700], currentAssets: [130, 90] });
    expect(x).toMatchObject({ equity: 620, liabilities: 930, assets: 920, gap: -10 });
  });

  it('splits current from non-current', () => {
    expect(isCurrent(15)).toBe(false);
    expect(isCurrent(15, 18)).toBe(true);
    expect(isCurrent(11, 6)).toBe(true);
    expect(loanSplit(500, 100)).toEqual({ current: 100, nonCurrent: 400 });
    expect(closingSurplus({ opening: -50, profit: 30 })).toBe(-20);
    expect(closingSurplus({ opening: 50, profit: 130, toReserves: 40, dividends: 60 })).toBe(80);
  });
});
