import { describe, expect, it } from 'vitest';
import { bestByCutOff, estimatesByPairs, estimatesWithIndex, factorPrices, factorReturn, indexCovariance, portfolioInIndexModel, returnAfterSurprises, totalVariance, tradeInStates } from '@/engine/investment/factorModels';

describe('single index model', () => {
  it('counts the estimates', () => {
    expect([estimatesWithIndex(10), estimatesByPairs(10)]).toEqual([32, 65]);
    // n returns, n variances, and one covariance for each pair.
    expect(estimatesByPairs(4)).toBe(4 + 4 + 6);
  });

  it('gives the same portfolio risk as the full table of covariances', () => {
    const ms = [{ weight: 0.5, beta: 0.8, own: 90 }, { weight: 0.3, beta: 1.2, own: 160 }, { weight: 0.2, beta: 1.5, own: 60 }];
    const r = portfolioInIndexModel(ms, 256);
    let full = 0;
    ms.forEach((a, i) => ms.forEach((b, j) => { full += a.weight * b.weight * (i === j ? totalVariance(a.beta, 256, a.own) : indexCovariance(a.beta, b.beta, 256)); }));
    expect(r.total).toBeCloseTo(full, 9);
    expect(r.market + r.own).toBeCloseTo(r.total, 9);
    expect(r.beta).toBeCloseTo(1.06, 9);
  });

  it('the cut-off portfolio has the highest excess return for its risk', () => {
    const shares = [{ excess: 9, beta: 1, own: 60 }, { excess: 11, beta: 1.4, own: 40 }, { excess: 4, beta: 0.8, own: 50 }, { excess: 3, beta: 1.2, own: 30 }];
    const best = bestByCutOff(shares, 100);
    expect(best.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    expect(best.taken).toBeLessThan(4);
    const sharpe = (w: number[]) => w.reduce((a, x, i) => a + x * shares[i]!.excess, 0) / Math.sqrt(portfolioInIndexModel(w.map((x, i) => ({ weight: x, beta: shares[i]!.beta, own: shares[i]!.own })), 100).total);
    const top = sharpe(best.weights);
    for (let i = 0; i <= 20; i++) for (let j = 0; i + j <= 20; j++) for (let k = 0; i + j + k <= 20; k++) expect(sharpe([i, j, k, 20 - i - j - k].map((x) => x / 20))).toBeLessThanOrEqual(top + 1e-9);
    // While shares are taken, the cut-off rate rises; it is highest at the last one that is taken.
    expect(Math.max(...best.ranked.map((r) => r.cut))).toBe(best.cutOff);
  });

  it('refuses shares that move against the index, and takes none without a reward', () => {
    expect(() => bestByCutOff([{ excess: 3, beta: -0.2, own: 30 }], 100)).toThrow();
    expect(bestByCutOff([{ excess: -3, beta: 1, own: 30 }], 100).taken).toBe(0);
  });
});

describe('arbitrage pricing', () => {
  it('returns from factor prices, and the prices back from two portfolios', () => {
    const [a, b] = [factorReturn(6, [1.2, 0.5], [5, 3]), factorReturn(6, [0.6, 1.1], [5, 3])];
    expect([a, b]).toEqual([13.5, 12.3]);
    expect(factorPrices(6, { sensitivities: [1.2, 0.5], ret: a }, { sensitivities: [0.6, 1.1], ret: b })).toEqual([5, 3]);
    expect(() => factorPrices(6, { sensitivities: [1, 2], ret: 9 }, { sensitivities: [2, 4], ret: 12 })).toThrow();
  });
  it('a trade without own money that gains in every state', () => {
    // Sell 100 of X at 180 and 100 of Y at 120, and buy 300 of Z at 100.
    expect(tradeInStates([-100, -100, 300], [180, 120, 100], [[234, 207, 126], [90, 120, 150], [120, 115, 120]])).toEqual({ cost: 0, worth: [3600, 1800, 8400] });
    expect(tradeInStates([1, 1], [40, 60], [[50, 30], [70, 50]])).toEqual({ cost: 100, worth: [120, 80] });
  });
  it('surprises move the return, forecasts do not', () => {
    expect(returnAfterSurprises(12, [1.5, -0.8], [2, 1])).toBe(14.2);
    expect(returnAfterSurprises(12, [1.5, -0.8], [0, 0], -1)).toBe(11);
  });
});
