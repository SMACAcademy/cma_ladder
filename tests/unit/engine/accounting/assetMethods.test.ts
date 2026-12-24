import { describe, expect, it } from 'vitest';
import { annuitySchedule, digitsCharge, sinkingFund, usageCharge } from '@/engine/accounting/assetMethods';

describe('charges by other methods', () => {
  it('sum of years digits falls each year and adds up', () => {
    expect([1, 2, 3, 4].map((y) => digitsCharge(50_000, 4, y))).toEqual([20_000, 15_000, 10_000, 5_000]);
    expect(() => digitsCharge(1000, 4, 5)).toThrow();
  });
  it('usage', () => {
    expect(usageCharge(9_00_000, 30_000, 2_500)).toBe(75_000);
    expect(() => usageCharge(100, 10, 11)).toThrow();
  });
  it('a sinking fund at 10% for 3 years reaches 3.31 times the charge', () => {
    const s = sinkingFund(10_000, 10, 3);
    expect(s.map((y) => y.interest)).toEqual([0, 1000, 2100]);
    expect(s[2]?.fund).toBe(33_100);
  });
  it('the annuity method ends at nil', () => {
    const s = annuitySchedule(33_100, 13_310, 10, 3);
    expect(s.map((y) => y.closing)).toEqual([23_100, 12_100, 0]);
  });
});
