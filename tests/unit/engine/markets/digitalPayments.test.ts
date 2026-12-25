import { describe, expect, it } from 'vitest';
import { cappedFee, floatValue, lossAfterGuarantee, lossCompensation, poolReturn, shortLoanRate } from '@/engine/markets/digitalPayments';

describe('digital payments and loans', () => {
  it('fee: nothing below the line, a share above it, and a cap', () => {
    const f = { from: 2000, pct: 0.4, cap: 300 };
    expect([1500, 2000, 5000, 75_000, 200_000].map((x) => cappedFee(x, f))).toEqual([0, 0, 20, 300, 300]);
  });
  it('float, compensation, guarantee', () => {
    expect(floatValue(5_00_000, 2, 9)).toBe(90_000);
    expect([lossCompensation(20_000, 85, 25_000), lossCompensation(40_000, 85, 25_000)]).toEqual([17_000, 25_000]);
    expect([lossAfterGuarantee(1000, 80, 5), lossAfterGuarantee(1000, 30, 5)]).toEqual([30, 0]);
  });
  it('short loan and pool of loans', () => {
    expect(shortLoanRate(9700, 10_200, 30)).toBeCloseTo((500 / 9700) * (365 / 30) * 100, 9);
    // 100 borrowers of ₹ 100: 95 pay 118, and the platform keeps 1.
    expect(poolReturn(18, 5, 1)).toBeCloseTo((95 * 118) / 100 - 100 - 1, 9);
  });
});
