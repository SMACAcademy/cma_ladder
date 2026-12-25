import { describe, expect, it } from 'vitest';
import {
  alpha, beta, betaFromCorrelation, capitalLineReturn, covarianceOf, deviationProducts, expected, holdingReturn, leastRiskWeight, marketVariancePart, pairRisk, pairVariance, pastVariance, requiredReturn, varianceOf,
} from '@/engine/finance/riskReturn';

describe('risk and return', () => {
  it('returns of one year', () => {
    expect(holdingReturn(200, 230, 10)).toBeCloseTo(20, 9);
    expect(holdingReturn(200, 160, 10)).toBeCloseTo(-15, 9);
  });
  it('expected return, variance and covariance over states', () => {
    const p = [0.2, 0.5, 0.3];
    // Mean 0.2×20 + 0.5×10 + 0.3×0 = 9. Squares 121, 1, 81.
    expect(expected([20, 10, 0], p)).toBe(9);
    expect(varianceOf([20, 10, 0], p)).toBeCloseTo(49, 9);
    // Shifting or turning a security moves its covariance as it should.
    expect(covarianceOf([20, 10, 0], [25, 15, 5], p)).toBeCloseTo(49, 9);
    expect(covarianceOf([20, 10, 0], [-20, -10, 0], p)).toBeCloseTo(-49, 9);
  });
  it('past returns as a population or a sample', () => {
    expect(deviationProducts([2, 4, 6], [1, 2, 6])).toBeCloseTo(10, 9);
    expect(pastVariance([2, 4, 4, 4, 5, 5, 7, 9], false)).toBe(4);
    expect(pastVariance([2, 4, 6], true)).toBe(4);
  });
  it('two securities together', () => {
    expect(pairRisk(0.5, 20, 10, 1)).toBeCloseTo(15, 9);
    expect(pairRisk(1 / 3, 20, 10, -1)).toBeCloseTo(0, 6);
    expect(pairVariance(0.6, 10, 20, 0)).toBeCloseTo(100, 9);
    // σ 10 and 12 with r 0.6: (144 − 72) ÷ (100 + 144 − 144) = 0.72.
    expect(leastRiskWeight(10, 12, 0.6)).toBeCloseTo(0.72, 9);
    for (const [a, b, r] of [[10, 25, -0.4], [18, 30, 0.2], [12, 13, 0.7]] as const) {
      const w = leastRiskWeight(a, b, r);
      for (const step of [-0.05, 0.05]) expect(pairVariance(w + step, a, b, r)).toBeGreaterThan(pairVariance(w, a, b, r));
    }
    expect(() => leastRiskWeight(10, 10, 1)).toThrow();
  });
  it('beta, required return and alpha', () => {
    expect(beta(96, 64)).toBe(1.5);
    expect(betaFromCorrelation(0.6, 20, 10)).toBeCloseTo(beta(0.6 * 20 * 10, 100), 9);
    expect(requiredReturn(6, 1.5, 14)).toBe(18);
    expect(requiredReturn(6, 1, 14)).toBe(14);
    expect(alpha(17, 6, 1.5, 14)).toBe(-1);
    expect(marketVariancePart(1.5, 8)).toBe(144);
    // Half in the market: half the risk and half the premium.
    expect(capitalLineReturn(6, 14, 20, 10)).toBeCloseTo(10, 9);
  });
});
