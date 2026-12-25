import { describe, expect, it } from 'vitest';
import {
  averageOfTwoValues, equityFromFirm, firmFromEquity, flowToEquity, flowToFirm, issuePriceFor, justifiedBookMultiple, justifiedEarningsMultiple, justifiedSalesMultiple, lastingValue, netAssetValue, partlyPaidValue, presentWorth, priceAfterRights, valueByDrivers, weightedMean, yieldValue,
} from '@/engine/investment/firmValue';

describe('free cash flow', () => {
  it('to the firm and to equity differ by interest after tax and net borrowing', () => {
    const firm = flowToFirm({ ebit: 200, tax: 25, depreciation: 40, capex: 90, workingCapital: 10 });
    expect(firm).toBe(90);
    const profit = (200 - 20) * 0.75;
    const equity = flowToEquity({ profit, depreciation: 40, capex: 90, workingCapital: 10, borrowed: 30, repaid: 12 });
    expect(equity).toBe(firm - 20 * 0.75 + 18);
  });

  it('value of flows, with growth for ever checked by a long sum', () => {
    let sum = 0;
    for (let y = 1; y <= 2000; y++) sum += (50 * 1.05 ** (y - 1)) / 1.12 ** y;
    expect(lastingValue(50, 12, 5)).toBeCloseTo(sum, 6);
    expect(() => lastingValue(50, 5, 5)).toThrow(RangeError);
    expect(presentWorth([10, 20], 100, [0.9, 0.8])).toBeCloseTo(9 + 16 + 80, 9);
    // Growth that earns just the rate adds nothing.
    expect(valueByDrivers(60, 6, 12, 12)).toBeCloseTo(60 / 0.12, 9);
    expect(valueByDrivers(60, 6, 24, 12)).toBeGreaterThan(500);
    expect(valueByDrivers(60, 6, 9, 12)).toBeLessThan(500);
  });

  it('from the firm to the equity and back', () => {
    const claims = { debt: 300, preference: 50, minority: 20, cash: 70 };
    expect(equityFromFirm(1000, claims)).toBe(700);
    expect(firmFromEquity(700, claims)).toBe(1000);
    expect(equityFromFirm(1000, { debt: 300, cash: 0 })).toBe(700);
  });
});

describe('multiples', () => {
  it('justified multiples agree with a value by dividends', () => {
    // Book value 100, return 15%, payout 60%: growth 6%, earnings 15, dividend 9, value 9 / 0.06 = 150.
    expect(justifiedEarningsMultiple(60, 12, 6)).toBeCloseTo(150 / 15, 9);
    expect(justifiedBookMultiple(15, 12, 6)).toBeCloseTo(1.5, 9);
    expect(justifiedSalesMultiple(5, 60, 12, 6)).toBeCloseTo(150 / 300, 9);
    expect(justifiedBookMultiple(12, 12, 6)).toBe(1);
  });
  it('weights', () => {
    expect(weightedMean([100, 200], [3, 1])).toBe(125);
    expect(weightedMean([100, 200], [0.5, 0.5])).toBe(150);
  });
});

describe('rights and bonus issues', () => {
  it('the holder is as rich as before', () => {
    const after = priceAfterRights(200, 4, 1, 150);
    expect(after).toBe(190);
    expect(5 * after - 150).toBe(800);
    expect(issuePriceFor(200, 4, 1, 190)).toBe(150);
    expect(priceAfterRights(300, 2, 1, 0)).toBe(200);
  });
});

describe('net assets, yield and their average', () => {
  it('net assets after all who come first', () => {
    expect(netAssetValue({ assets: 1500, gain: 100, owed: 600, preference: 100 }, 5)).toBe(180);
    expect(netAssetValue({ assets: 1500, owed: 600 }, 5)).toBe(180);
    expect(yieldValue(36, 15)).toBeCloseTo(240, 9);
    expect(averageOfTwoValues(180, 240)).toBe(210);
  });
  it('partly paid shares: all values add up to the net assets, and differ by what is unpaid', () => {
    const classes = [{ count: 20, paid: 10 }, { count: 30, paid: 5 }, { count: 10, paid: 2.5 }];
    const [a, b, c] = classes.map((x) => partlyPaidValue(975, classes, x.paid)) as [number, number, number];
    expect([a, b, c]).toEqual([20, 15, 12.5]);
    expect(20 * a + 30 * b + 10 * c).toBe(975);
  });
});
