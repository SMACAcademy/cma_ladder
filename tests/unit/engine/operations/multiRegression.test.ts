import { describe, expect, it } from 'vitest';
import { smooth } from '@/engine/operations/forecast';
import { deviationSums, fitTwo, onPlane, shareExplained, smoothingWeights, twoIndustries } from '@/engine/operations/multiRegression';

describe('regression with two causes', () => {
  const x1 = [2, 4, 5, 7, 8, 10];
  const x2 = [1, 3, 2, 5, 3, 4];
  it('finds a plane again from its own points', () => {
    const p = fitTwo(x1, x2, x1.map((a, i) => 12 + 3 * a - 2 * x2[i]!));
    expect([p.b0, p.b1, p.b2].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([12, 3, -2]);
    expect(onPlane(p, 6, 2)).toBeCloseTo(26, 9);
  });
  it('leaves errors that add to nil and have no link to either cause', () => {
    const y = [20, 24, 31, 30, 41, 44];
    const p = fitTwo(x1, x2, y);
    const left = y.map((v, i) => v - onPlane(p, x1[i]!, x2[i]!));
    for (const w of [y.map(() => 1), x1, x2]) expect(left.reduce((a, e, i) => a + e * w[i]!, 0)).toBeCloseTo(0, 9);
    const moved = y.map((_, i) => onPlane({ ...p, b1: p.b1 + 0.1 }, x1[i]!, x2[i]!));
    expect(shareExplained(y, moved).share).toBeLessThan(shareExplained(y, y.map((v, i) => v - left[i]!)).share);
  });
  it('sums of deviations by hand, and no answer for causes that move together', () => {
    expect(deviationSums([1, 2, 3], [1, 1, 4], [2, 4, 9])).toEqual({ s11: 2, s22: 6, s12: 3, s1y: 7, s2y: 12 });
    expect(() => fitTwo([1, 2, 3, 4], [2, 4, 6, 8], [1, 5, 2, 8])).toThrow();
    expect(() => fitTwo([1, 2], [2, 4], [1, 5])).toThrow();
  });
  it('share explained: all, nothing, and by hand', () => {
    expect(shareExplained([1, 2, 3], [1, 2, 3]).share).toBe(1);
    expect(shareExplained([1, 2, 3], [2, 2, 2]).share).toBe(0);
    expect(shareExplained([10, 20, 30], [12, 18, 30])).toEqual({ total: 200, left: 8, share: 0.96 });
    expect(() => shareExplained([5, 5], [5, 5])).toThrow();
  });
});

describe('smoothing and input–output', () => {
  it('the weights give the smoothed forecast and add up to one', () => {
    const { weights, start } = smoothingWeights(0.3, 4);
    expect(weights.reduce((a, b) => a + b, start)).toBeCloseTo(1, 12);
    const xs = [50, 60, 40, 70];
    expect([...xs].reverse().reduce((a, x, i) => a + x * weights[i]!, 45 * start)).toBeCloseTo(smooth(45, xs, 0.3).at(-1)!, 9);
    expect(() => smoothingWeights(0, 3)).toThrow();
  });
  it('two industries make what they use and what is wanted', () => {
    const [p, q] = twoIndustries([[0.2, 0.4], [0.3, 0.1]], [60, 90]);
    expect(p - 0.2 * p - 0.4 * q).toBeCloseTo(60, 9);
    expect(q - 0.3 * p - 0.1 * q).toBeCloseTo(90, 9);
    expect(() => twoIndustries([[0.7, 0.6], [0.6, 0.7]], [1, 1])).toThrow();
  });
});
