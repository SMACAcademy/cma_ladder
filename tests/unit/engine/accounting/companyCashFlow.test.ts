import { describe, expect, it } from 'vitest';
import { cameIn, companyCashFlow, directOperating, profitBeforeTax, wentOut } from '@/engine/accounting/companyCashFlow';

describe('cash flow statement of a company', () => {
  it('adds up the three groups and reaches the closing cash', () => {
    // 200 + 50 − 10 = 240; − 30 + 15 = 225; − 60 = 165; − 120 + 40; 25 + 85 + 2.
    const x = companyCashFlow({ profitBeforeTax: 200, adjustments: [50, -10], workingCapital: [-30, 15], taxPaid: 60, investing: [-150, 30], financing: [100, -60], opening: 25, exchange: 2 });
    expect(x).toEqual({ operatingProfit: 240, generated: 225, operating: 165, investing: -120, financing: 40, net: 85, closing: 112 });
  });

  it('gives the same operating cash by the direct method', () => {
    // Sales 1,000 less cost and expenses 750 less depreciation 50 = profit 200. Debtors rose 30, creditors rose 15.
    const direct = directOperating({ receipts: [1000 - 30], payments: [750 - 15], taxPaid: 60 });
    const indirect = companyCashFlow({ profitBeforeTax: 200, adjustments: [50], workingCapital: [-30, 15], taxPaid: 60, investing: [], financing: [], opening: 0 }).operating;
    expect(direct).toBe(175);
    expect(indirect).toBe(175);
  });

  it('finds the missing figure of an account', () => {
    // Plant 400 to 520 at cost, with 60 sold and 20 scrapped: 200 bought.
    expect(cameIn({ open: 400, close: 520, out: [60, 20] })).toBe(200);
    // Provision 40 to 55 with a charge of 70: 55 paid.
    expect(wentOut({ open: 40, close: 55, in: [70] })).toBe(55);
    expect(cameIn({ open: 90, close: 130, out: [25], otherIn: [15] })).toBe(50);
    expect(wentOut({ open: 90, close: 60, in: [10], otherOut: [15] })).toBe(25);
  });

  it('rebuilds the profit before tax', () => {
    expect(profitBeforeTax({ open: 300, close: 380, appropriations: [50, 30], tax: 60 })).toBe(220);
  });
});
