import { describe, expect, it } from 'vitest';
import {
  bestRiskyWeights, bestShare, correlationMatrix, covarianceMatrix, covarianceWithPortfolio, equalSpreadVariance, estimatesNeeded, geared, holdingsNeeded, leastRiskWeights,
  partsOfVariance, portfolioReturn, portfolioRisk, portfolioVariance, possible, slope, splitByBeta, utility,
} from '@/engine/investment/portfolio';
import { leastRiskWeight, pairVariance } from '@/engine/finance/riskReturn';

const three = covarianceMatrix([10, 20, 30], correlationMatrix(3, [0.5, 0, -0.2]));

describe('portfolios of many securities', () => {
  it('builds the matrix from risks and correlations', () => {
    expect(three).toEqual([[100, 100, 0], [100, 400, -120], [0, -120, 900]]);
  });

  it('variance is the sum of all nine cells, and its parts add up', () => {
    const w = [0.5, 0.3, 0.2];
    let all = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) all += w[i]! * w[j]! * three[i]![j]!;
    expect(portfolioVariance(w, three)).toBeCloseTo(all, 9);
    expect(portfolioVariance(w, three)).toBeCloseTo(25 + 36 + 36 + 30 + 0 - 14.4, 9);
    expect(portfolioRisk(w, three)).toBeCloseTo(Math.sqrt(112.6), 9);
    expect(partsOfVariance(w, three).reduce((a, b) => a + b, 0)).toBeCloseTo(112.6, 9);
    expect(portfolioReturn(w, [8, 12, 20])).toBeCloseTo(11.6, 9);
  });

  it('agrees with the rule for two securities', () => {
    const m = covarianceMatrix([12, 25], correlationMatrix(2, [0.3]));
    expect(portfolioVariance([0.6, 0.4], m)).toBeCloseTo(pairVariance(0.6, 12, 25, 0.3), 9);
    expect(leastRiskWeights(m)[0]).toBeCloseTo(leastRiskWeight(12, 25, 0.3), 8);
  });

  it('at the least risk every covariance with the portfolio is the same, and any step away adds risk', () => {
    const w = leastRiskWeights(three);
    const c = covarianceWithPortfolio(w, three);
    expect(c[0]).toBeCloseTo(c[1]!, 5);
    expect(c[0]).toBeCloseTo(c[2]!, 5);
    const least = portfolioVariance(w, three);
    for (const d of [[0.05, -0.05, 0], [0, 0.04, -0.04], [-0.03, 0, 0.03]]) expect(portfolioVariance(w.map((x, i) => x + d[i]!), three)).toBeGreaterThan(least);
  });

  it('knows correlations that cannot hold together', () => {
    expect(possible(three)).toBe(true);
    expect(possible(covarianceMatrix([1, 1, 1], correlationMatrix(3, [0.9, 0.9, -0.9])))).toBe(false);
    expect(possible([[0.015, 0.03], [0.03, 0.025]])).toBe(false);
  });

  it('best risky mixture has the steepest line', () => {
    const m = covarianceMatrix([15, 25], correlationMatrix(2, [0.2]));
    const w = bestRiskyWeights([11, 17], 6, m);
    const s = (x: number) => slope(11 * x + 17 * (1 - x), 6, portfolioRisk([x, 1 - x], m));
    expect(w[0]! + w[1]!).toBeCloseTo(1, 8);
    for (const d of [-0.05, 0.05]) expect(s(w[0]! + d)).toBeLessThan(s(w[0]!));
  });

  it('equal spreads: the formula is the matrix with equal weights', () => {
    const m = covarianceMatrix([20, 20, 20, 20], correlationMatrix(4, [0.3, 0.3, 0.3, 0.3, 0.3, 0.3]));
    expect(portfolioVariance([0.25, 0.25, 0.25, 0.25], m)).toBeCloseTo(equalSpreadVariance(4, 400, 120), 9);
    expect(holdingsNeeded(148, 400, 120)).toBe(10);
    expect(equalSpreadVariance(10, 400, 120)).toBeCloseTo(148, 9);
    expect(holdingsNeeded(147, 400, 120)).toBe(11);
    expect(holdingsNeeded(120, 400, 120)).toBeNull();
    expect(estimatesNeeded(50)).toEqual({ returns: 50, variances: 50, covariances: 1225, all: 1325 });
  });

  it('splits risk by beta, and gears a fund', () => {
    expect(splitByBeta([0.5, 0.5], [1.2, 0.8], [20, 10], 15)).toEqual({ beta: 1, market: 225, own: 125, total: 350 });
    expect(geared(1.5, 14, 6)).toBe(18);
    expect(geared(1.5, 14, 6, 10)).toBe(16);
    expect(geared(0.5, 14, 6, 10)).toBe(10);
  });

  it('utility: the best share gives more than its neighbours', () => {
    const y = bestShare(14, 6, 400, 50);
    expect(y).toBeCloseTo(0.5, 9);
    const u = (s: number) => utility(6 + 8 * s, 400 * s * s, 50);
    expect(u(0.5)).toBeGreaterThan(u(0.45));
    expect(u(0.5)).toBeGreaterThan(u(0.55));
  });
});
