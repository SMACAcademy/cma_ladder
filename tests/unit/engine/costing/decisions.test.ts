import { describe, expect, it } from 'vitest';
import { averages, best, costs, evpi, expected, greatestRegret, hurwicz, lowest, regrets, spread, stockPayoff, winner, withPerfectInformation, worst } from '@/engine/costing/decisions';

/** A: 50, 20, −10. B: 30, 25, 15. C: 80, 5, −30. */
const T = [[50, 20, -10], [30, 25, 15], [80, 5, -30]];

describe('choices from a payoff table', () => {
  it('finds worst, best and average of each act', () => {
    expect(worst(T)).toEqual([-10, 15, -30]);
    expect(best(T)).toEqual([50, 30, 80]);
    expect(averages(T)).toEqual([20, 70 / 3, 55 / 3]);
    expect([winner(worst(T)), winner(best(T)), winner(averages(T))]).toEqual([1, 2, 1]);
  });

  it('weighs best and worst', () => {
    // At 0.4: A 14, B 21, C 14.
    expect(hurwicz(T, 0.4).map((x) => Math.round(x * 1e9) / 1e9)).toEqual([14, 21, 14]);
    expect(hurwicz(T, 1)).toEqual(best(T));
    expect(hurwicz(T, 0)).toEqual(worst(T));
    expect(() => hurwicz(T, 1.2)).toThrow(RangeError);
  });

  it('works out regrets down each column', () => {
    expect(regrets(T)).toEqual([[30, 5, 25], [50, 0, 0], [0, 20, 45]]);
    expect(greatestRegret(T)).toEqual([30, 50, 45]);
    expect(lowest(greatestRegret(T))).toBe(0);
    expect(regrets(costs([[10, 40], [25, 30]]))).toEqual([[0, 10], [15, 0]]);
  });

  it('gives expected values, and the same EVPI by two roads', () => {
    const p = [0.3, 0.5, 0.2];
    // A 15 + 10 − 2 = 23; B 9 + 12.5 + 3 = 24.5; C 24 + 2.5 − 6 = 20.5; perfect 24 + 12.5 + 3 = 39.5.
    expect(expected(T, p).map((x) => Math.round(x * 1e9) / 1e9)).toEqual([23, 24.5, 20.5]);
    expect(withPerfectInformation(T, p)).toBeCloseTo(39.5, 9);
    expect(evpi(T, p)).toBeCloseTo(15, 9);
    expect(Math.min(...expected(regrets(T), p))).toBeCloseTo(15, 9);
    expect(() => expected(T, [0.5, 0.4, 0.2])).toThrow(RangeError);
  });

  it('reports a tie, and refuses a ragged table', () => {
    expect(winner([4, 7, 7])).toBe(-1);
    expect(lowest([4, 7, 7])).toBe(0);
    expect(() => worst([[1, 2], [3]])).toThrow(RangeError);
  });

  it('values a stock bought before demand is known', () => {
    expect(stockPayoff({ price: 50, cost: 30, stock: 20, demand: 15 })).toBe(150);
    expect(stockPayoff({ price: 50, cost: 30, salvage: 10, stock: 20, demand: 15 })).toBe(200);
    expect(stockPayoff({ price: 50, cost: 30, salvage: -5, stock: 20, demand: 25 })).toBe(400);
  });

  it('measures how far results spread around their expected value', () => {
    // Mean 0.2 x 60 + 0.8 x 110 = 100; distances 40 and 10; variance 0.2 x 1,600 + 0.8 x 100 = 400.
    const r = spread([60, 110], [0.2, 0.8]);
    expect([r.mean, r.variance, r.deviation, r.variation].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([100, 400, 20, 20]);
    expect(() => spread([60, 110], [0.2, 0.7])).toThrow(RangeError);
  });
});
