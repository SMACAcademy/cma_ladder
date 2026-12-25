import { describe, expect, it } from 'vitest';
import { averageBeyond, expectedLoss, historicalVar, normalVar, overDays, partLost, together } from '@/engine/markets/riskMeasures';

describe('measures of financial risk', () => {
  it('works out value at risk by the normal method', () => {
    expect(normalVar(1_00_00_000, 2, 1.65)).toBeCloseTo(3_30_000, 6);
    // Over a year with an expected gain of 12%: 1.65 × 20 − 12 = 21%.
    expect(normalVar(100, 20, 1.65, 12)).toBeCloseTo(21, 9);
    expect(overDays(10, 9)).toBe(30);
  });
  it('puts two positions together', () => {
    expect(together(3, 4, 0)).toBe(5);
    expect(together(3, 4, 1)).toBe(7);
    expect(together(3, 4, -1)).toBe(1);
    expect(together(3, -4, 1)).toBe(1);
  });
  it('reads value at risk and the average beyond it off a list', () => {
    const r = [5, -9, 3, -2, -7, 1, -4, 8, 2, 6];
    // Two of ten results are worse than −4.
    expect(historicalVar(r, 2)).toBe(4);
    expect(averageBeyond(r, 2)).toBe(8);
    expect(() => historicalVar(r, 10)).toThrow();
  });
  it('finds the expected loss and the part that security does not cover', () => {
    expect(expectedLoss(50_00_000, 2, 40)).toBe(40_000);
    // 80 × 0.9 = 72 of 120 come back.
    expect(partLost(120, 80, 10)).toBeCloseTo(40, 9);
    expect(partLost(120, 200, 10)).toBe(0);
  });
});
