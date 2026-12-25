import { describe, expect, it } from 'vitest';
import { assetIncome, deducted, fallToSale, flatTax, leftPerToken, tokenIncome } from '@/engine/markets/digitalAssets';

describe('digital assets', () => {
  it('tax: losses do not lower the income, and cess is on the tax', () => {
    const income = assetIncome([{ sale: 500, cost: 300 }, { sale: 100, cost: 250 }]);
    expect(income).toBe(200);
    expect(flatTax(income, 30, 4)).toBeCloseTo(62.4, 9);
  });
  it('deduction at source is on the price, and only above the limit', () => {
    expect([deducted(10_000, 1, 10_000), deducted(80_000, 1, 10_000)]).toEqual([0, 800]);
  });
  it('loan on coins: at the fall found, the cover is just met', () => {
    const f = fallToSale(200_000, 100_000, 125);
    expect(f).toBeCloseTo(37.5, 9);
    expect((200_000 * (100 - f)) / 100 / 100_000).toBeCloseTo(1.25, 9);
  });
  it('run and token income', () => {
    expect(leftPerToken({ cash: 20, bonds: 80, bondPct: 100, issued: 100, redeemed: 60 })).toBeCloseTo(100, 9);
    expect(leftPerToken({ cash: 20, bonds: 80, bondPct: 90, issued: 100, redeemed: 60 })).toBeCloseTo(80, 9);
    expect(tokenIncome(1000, 200, 400, 5)).toBe(10);
  });
});
