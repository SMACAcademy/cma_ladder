import { describe, expect, it } from 'vitest';
import { branchYear, costIn, invoiced, loadIn } from '@/engine/accounting/branch';

const fifth = { cost: 4, price: 5 };

describe('a dependent branch', () => {
  it('splits an invoice price', () => {
    expect(loadIn(50_000, fifth)).toBe(10_000);
    expect(costIn(50_000, fifth)).toBe(40_000);
    expect(invoiced(40_000, fifth)).toBe(50_000);
  });

  it('works a year at invoice price', () => {
    const y = branchYear({ pricing: fifth, openStock: 30_000, sent: 2_00_000, returned: 5000, cashSales: 80_000, creditSales: 1_10_000, returnsIn: 4000, openDebtors: 20_000, received: 90_000, discount: 1000, badDebts: 500, expenses: 12_000 });
    // 30,000 + 2,00,000 − 5,000 − 1,86,000.
    expect(y).toMatchObject({ closeStock: 39_000, netSales: 186_000, closeDebtors: 34_500, gross: 37_200, net: 23_700 });
  });

  it('takes a normal loss out of gross profit, and only the load of an abnormal loss', () => {
    const y = branchYear({ pricing: fifth, openStock: 0, sent: 1_00_000, cashSales: 70_000, creditSales: 0, normalLoss: 5000, abnormalLoss: 10_000, claim: 6000 });
    expect(y.closeStock).toBe(15_000);
    // Sales 70,000 less cost 56,000, less 4,000 cost of the normal loss.
    expect(y.gross).toBe(10_000);
    expect(y.net).toBe(10_000 - 8000 + 6000);
  });

  it('agrees with a working at cost when credit prices are higher and customers send goods straight to the head office', () => {
    // Cost 100, invoice 160, list 200. Credit sales 1,00,000 at list, of which 10,000 goes straight back.
    const y = branchYear({ pricing: { cost: 5, price: 8 }, openStock: 16_000, sent: 1_60_000, cashSales: 48_000, creditSales: 1_00_000, direct: 8000, directExcess: 2000, excess: 18_000, abnormalLoss: 1600 });
    expect(y.closeStock).toBe(16_000 + 160_000 - 8000 - 48_000 - 72_000 - 1600);
    expect(y.gross).toBe(48_000 - 30_000 + 90_000 - 45_000);
    expect(y.net).toBe(y.gross - 1000);
  });

  it('counts a surplus of stock as a gain', () => {
    const y = branchYear({ pricing: fifth, openStock: 0, sent: 50_000, cashSales: 40_000, creditSales: 0, abnormalLoss: -1000 });
    expect(y.closeStock).toBe(11_000);
    // Profit on the goods sold, and the cost of what was found.
    expect([y.gross, y.net]).toEqual([8000, 8800]);
  });
});
