import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A52.pack';
import { templates } from '@/generators/A/A52';
import { packSuite } from './C01.suite';

describe('A52 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the year of the Kota branch holds by hand', () => {
    expect(P.year).toEqual({ closeStock: 57_000, closeDebtors: 24_500, netSales: 226_000, gross: 45_200, net: 17_300 });
    // Debit side of the Branch Account, and the credit side.
    expect(40_000 + 20_000 + 1000 + 250_000 + 25_000 + 1000 + 11_400 + 17_300).toBe(365_700);
    expect(8000 + 220_000 + 5000 + 50_000 + 57_000 + 24_500 + 1200).toBe(365_700);
    expect(P.total).toBe(365_700);
    expect(1000 + 3000 - 1200).toBe(2800);
    expect(P.YEAR.expenses).toBe(P.CASH.paid + 2800);
    // Branch Stock and Branch Adjustment.
    expect(40_000 + 250_000 + 4000).toBe(294_000);
    expect(90_000 + 140_000 + 5000 + 2000 + 57_000).toBe(294_000);
    expect(8000 + 49_000 - 11_400 - 400).toBe(45_200);
    expect(45_200 - 1600 - 22_000 - 2800 - 1000 - 500).toBe(17_300);
  });

  it('the questions of the pack hold by hand', () => {
    expect(45_200 + 400 - 2000).toBe(43_600);
    expect(43_600 - 22_000 - 2800 - 1000 - 500).toBe(17_300);
    expect(110_000 + 150_000 + 50_000 + 10_000).toBe(320_000);
    expect(1000 * 110 - 65_000 - 1000 * 60).toBe(-15_000);
    // The theft: stock 12,000 lower, 9,000 received; the credit of 12,000 brings the profit back.
    expect(-12_000 + 9000).toBe(-3000);
    expect(-12_000 + 12_000).toBe(0);
  });
});
