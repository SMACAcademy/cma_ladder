import { describe, expect, it } from 'vitest';
import {
  averageCost, breakPoint, capmCost, earningsPerShare, financialBreakEven, financialLeverage, gordonPrice, growthCost, indifferenceEbit, interestAfterTax,
  leveredEquityCost, lintnerDividend, mmClosingPrice, mmNewMoney, operatingLeverage, perpetualCost, redeemableCost, redeemableCostGapAllowed, retainedCost,
  retentionGrowth, valueWithDebt, walterPrice,
} from '@/engine/finance/capital';

describe('cost of each source', () => {
  it('debt and preference shares', () => {
    expect(perpetualCost(interestAfterTax(12, 25), 90)).toBeCloseTo(10, 9);
    // 7.5 + 10 ÷ 5 = 9.5 on an average of 95.
    expect(redeemableCost(7.5, 100, 90, 5)).toBeCloseTo(10, 9);
    // 10 + 2 = 12 before tax, 9 after 25%, on 95.
    expect(redeemableCostGapAllowed(10, 100, 90, 5, 25)).toBeCloseTo((9 / 95) * 100, 9);
    expect(redeemableCost(8, 100, 110, 5)).toBeCloseTo((6 / 105) * 100, 9);
  });
  it('equity and retained earnings', () => {
    expect(growthCost(6, 75, 5)).toBeCloseTo(13, 9);
    expect(retentionGrowth(40, 15)).toBeCloseTo(6, 9);
    expect(capmCost(7, 1.2, 12)).toBeCloseTo(13, 9);
    expect(retainedCost(15, 20, 2)).toBeCloseTo(11.76, 9);
  });
});

it('averages and break points', () => {
  expect(averageCost([{ amount: 60, cost: 15 }, { amount: 40, cost: 7.5 }])).toBeCloseTo(12, 9);
  expect(breakPoint(300_000, 60)).toBe(500_000);
});

describe('leverage and plans', () => {
  it('degrees', () => {
    expect(operatingLeverage(500_000, 300_000)).toBeCloseTo(2.5, 9);
    expect(operatingLeverage(200_000, 300_000)).toBeCloseTo(-2, 9);
    // 21,000 of preference dividend needs 30,000 before 30% tax.
    expect(financialBreakEven(50_000, 21_000, 30)).toBeCloseTo(80_000, 9);
    expect(financialLeverage(200_000, 50_000, 21_000, 30)).toBeCloseTo(200 / 120, 9);
  });
  it('at the indifference point the earnings per share agree', () => {
    const [a, b] = [{ interest: 0, preference: 14_000, shares: 30_000 }, { interest: 60_000, preference: 0, shares: 20_000 }];
    const x = indifferenceEbit(a, b, 30);
    expect(earningsPerShare(x, a, 30)).toBeCloseTo(earningsPerShare(x, b, 30), 9);
    // 30,000 × (x − 60,000) = 20,000 × (x − 20,000).
    expect(x).toBeCloseTo(140_000, 6);
  });
});

it('Modigliani and Miller on structure', () => {
  expect(valueWithDebt(1_000_000, 400_000, 25)).toBe(1_100_000);
  // No tax: 12 + 4 × 1 = 16, and the average stays at 12.
  expect(leveredEquityCost(12, 8, 500, 500)).toBeCloseTo(16, 9);
  // With tax the equity earns (EBIT − interest)(1 − t): EBIT 160 gives an all-equity value of 1,000 at 12% and 25% tax.
  expect(leveredEquityCost(12, 8, 400, 700, 25)).toBeCloseTo((((160 - 32) * 0.75) / 700) * 100, 9);
});

describe('dividends', () => {
  it('Walter and Gordon', () => {
    expect(walterPrice(10, 4, 15, 10)).toBeCloseTo(130, 9);
    expect(walterPrice(10, 4, 10, 10)).toBeCloseTo(100, 9);
    // Growth 6%: 4 ÷ (0.10 − 0.06).
    expect(gordonPrice(10, 60, 10, 10)).toBeCloseTo(100, 9);
    expect(gordonPrice(10, 40, 15, 12)).toBeCloseTo(100, 9);
  });
  it('MM and Lintner', () => {
    expect(mmClosingPrice(100, 10, 5)).toBeCloseTo(105, 9);
    expect(mmClosingPrice(100, 10, 0)).toBeCloseTo(110, 9);
    expect(mmNewMoney(2_000_000, 1_000_000, 5, 100_000)).toBe(1_500_000);
    expect(lintnerDividend(4, 12, 50, 0.4)).toBeCloseTo(4.8, 9);
  });
});
