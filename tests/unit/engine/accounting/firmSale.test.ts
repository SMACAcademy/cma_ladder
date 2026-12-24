import { describe, expect, it } from 'vitest';
import { byNetAssets, byPayments, goodwillOrReserve, goodwillThroughCapitals, keepOldPosition, resultOfSale, sharesFor } from '@/engine/accounting/firmSale';

describe('sale and merger of firms', () => {
  it('finds the consideration by net assets and by payments', () => {
    expect(byNetAssets([1_00_000, 60_000, 40_000], [30_000, 10_000])).toBe(1_60_000);
    expect(byPayments([{ number: 8000, price: 15 }, { number: 200, price: 100 }, { number: 1, price: 20_000 }])).toBe(1_60_000);
  });
  it('tells goodwill from a capital reserve', () => {
    expect(goodwillOrReserve(1_80_000, 1_60_000)).toBe(20_000);
    expect(goodwillOrReserve(1_50_000, 1_60_000)).toBe(-10_000);
  });
  it('splits an issue of shares into capital and premium', () => {
    expect(sharesFor(1_20_000, 10, 15)).toEqual({ number: 8000, capital: 80_000, premium: 40_000 });
    expect(sharesFor(1_20_000, 10, 10).premium).toBe(0);
  });
  it('gives the result of a sale, equal to the change in what the partners own', () => {
    const s = { assets: 3_00_000, provisions: 5000, liabilities: 80_000, consideration: 2_40_000, otherAssets: 12_000, debtsPaid: 9000, expenses: 4000 };
    expect(resultOfSale(s)).toBe(24_000);
    // Net assets before 2,25,000; after: 2,40,000 + 12,000 - 9,000 - 4,000 + 10,000 of cash left out of both.
    expect(2_40_000 + 12_000 - 9000 - 4000 - (3_00_000 - 5000 - 80_000)).toBe(24_000);
  });
  it('writes goodwill off in the new ratio, with no effect on the total', () => {
    const net = goodwillThroughCapitals([18_000, 12_000, 20_000, 10_000], [3, 2, 3, 2]);
    expect(net).toEqual([0, 0, 2000, -2000]);
    expect(net.reduce((a, b) => a + b, 0)).toBe(0);
  });
  it('keeps the old position with shares in the profit ratio', () => {
    expect(keepOldPosition([1_00_000, 90_000, 50_000], [5, 3, 2])).toEqual({ equity: [1_00_000, 60_000, 40_000], rest: [0, 30_000, 10_000] });
  });
});
