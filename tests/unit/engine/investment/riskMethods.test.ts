import { describe, expect, it } from 'vitest';
import { netPresentValue } from '@/engine/finance/investment';
import { hiddenRate, lastCoefficientAtNil, matchingCoefficient, otherBeta, sureFlows, sureNpv } from '@/engine/investment/riskMethods';

describe('certainty equivalents and risk-adjusted rates', () => {
  it('cuts the flows and discounts at the risk-free rate', () => {
    expect(sureFlows([100, 200], [0.9, 0.8])).toEqual([90, 160]);
    // 90 ÷ 1.05 + 160 ÷ 1.1025 − 200 = 85.714 + 145.125 − 200
    expect(sureNpv(5, 200, [100, 200], [0.9, 0.8])).toBeCloseTo(30.839, 3);
    expect(() => sureFlows([1], [1, 1])).toThrow(RangeError);
  });

  it('matching coefficients give the NPV of the risk-adjusted rate', () => {
    const flows = [400, 500, 600];
    const cs = [1, 2, 3].map((t) => matchingCoefficient(6, 15, t));
    expect(cs[0]).toBeCloseTo(1.06 / 1.15, 12);
    expect(sureNpv(6, 900, flows, cs)).toBeCloseTo(netPresentValue(15, 900, flows), 9);
  });

  it('finds the rate behind a coefficient', () => {
    expect(hiddenRate(8, 0.9, 1)).toBeCloseTo(20, 9);
    expect(hiddenRate(8, 0.81, 2)).toBeCloseTo(20, 9);
    expect(hiddenRate(6, matchingCoefficient(6, 13, 4), 4)).toBeCloseTo(13, 9);
  });

  it('finds the last coefficient and the other beta', () => {
    const c = lastCoefficientAtNil(6, 250, [100, 100, 150], [0.9, 0.8]);
    expect(sureNpv(6, 250, [100, 100, 150], [0.9, 0.8, c])).toBeCloseTo(0, 9);
    expect(otherBeta(1.2, 0.8, 0.5)).toBeCloseTo(1.6, 9);
  });
});
