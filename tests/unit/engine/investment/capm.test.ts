import { describe, expect, it } from 'vitest';
import { alphaFromIntercept, borrowedForBeta, characteristicLine, lineThrough, movedForBeta, soldForBeta } from '@/engine/investment/capm';

describe('capital asset pricing model helpers', () => {
  it('finds the line behind two fair shares', () => {
    expect(lineThrough({ beta: 0.5, ret: 10 }, { beta: 1.75, ret: 20 })).toEqual({ riskFree: 6, premium: 8 });
    expect(() => lineThrough({ beta: 1, ret: 10 }, { beta: 1, ret: 12 })).toThrow();
  });
  it('draws the characteristic line, worked by hand', () => {
    // Distances: market 0, 6, -10, 8, -4; share -14, 11, -8, 14, -3. Products 270, squares 216 and 586.
    const l = characteristicLine([4, 10, -6, 12, 0], [-8, 17, -2, 20, 3]);
    expect(l.beta).toBeCloseTo(1.25, 9);
    expect(l.intercept).toBeCloseTo(1, 9);
    expect(l.fit).toBeCloseTo((270 * 270) / (216 * 586), 9);
  });
  it('turns the intercept of whole returns into alpha', () => {
    const [m, s, f] = [[4, 10, -6, 12, 0], [-8, 17, -2, 20, 3], 6];
    const whole = characteristicLine(m.map((x) => x + f), s.map((x) => x + f));
    expect(alphaFromIntercept(whole.intercept, f, whole.beta)).toBeCloseTo(1, 9);
  });
  it('moves the beta of a portfolio to its target', () => {
    // 1,00,000 at 2.0 down to 1.2: keep 60,000 in the shares.
    expect(soldForBeta(100_000, 2, 1.2)).toBe(40_000);
    // 1,00,000 at 1.2 up to 1.8: hold 1,50,000.
    expect(borrowedForBeta(100_000, 1.2, 1.8)).toBe(50_000);
    // 100 at 1.4 to 1.2 by moving from 1.6 to 0.6: 20 moved, 20 × 1.0 = 100 × 0.2.
    expect(movedForBeta(100, 1.4, 1.2, 1.6, 0.6)).toBeCloseTo(20, 9);
  });
});
