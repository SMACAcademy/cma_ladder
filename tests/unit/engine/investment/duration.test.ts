import { describe, expect, it } from 'vitest';
import { bondFlows, bondPrice, worthOf } from '@/engine/investment/bonds';
import { changeOf, convexity, effectiveDuration, macaulay, modified, parDuration, portfolioDuration, shareOfLonger } from '@/engine/investment/duration';

describe('duration and convexity', () => {
  it('duration of a zero coupon bond is its life, and that of a coupon bond is shorter', () => {
    expect(macaulay([0, 0, 0, 1000], 9)).toBeCloseTo(4, 12);
    expect(macaulay(bondFlows(100, 1000, 3), 10)).toBeCloseTo((90.909 + 2 * 82.645 + 3 * 826.446) / 1000, 4);
    expect(macaulay(bondFlows(50, 1000, 8), 9)).toBeLessThan(8);
  });

  it('modified duration and convexity are the derivatives of the price', () => {
    const f = bondFlows(80, 1000, 7);
    const h = 1e-4;
    const p = (y: number) => worthOf(f, y);
    const slope = (p(10 + h) - p(10 - h)) / (2 * h);
    expect((-slope / p(10)) * 100).toBeCloseTo(modified(macaulay(f, 10), 10), 5);
    const d = 0.01;
    const bend = (p(10 + d) + p(10 - d) - 2 * p(10)) / d ** 2;
    expect((bend / p(10)) * 10_000).toBeCloseTo(convexity(f, 10), 2);
  });

  it('both together come close to the true change of the price', () => {
    const f = bondFlows(60, 1000, 12);
    for (const move of [-2, 1.5]) {
      const truth = (worthOf(f, 8 + move) / worthOf(f, 8) - 1) * 100;
      const [one, both] = [changeOf(modified(macaulay(f, 8), 8), move), changeOf(modified(macaulay(f, 8), 8), move, convexity(f, 8))];
      expect(Math.abs(both - truth)).toBeLessThan(Math.abs(one - truth) / 5);
      expect(one).toBeLessThan(truth);
    }
  });

  it('half-yearly compounding, duration from prices and at par', () => {
    const f = bondFlows(40, 1000, 10);
    const years = macaulay(f, 4) / 2;
    const p = (y: number) => bondPrice(40, 1000, y / 2, 10);
    expect(effectiveDuration(p(8), p(7.9), p(8.1), 0.1)).toBeCloseTo(modified(years, 8, 2), 2);
    expect(parDuration(9, 6)).toBeCloseTo(macaulay(bondFlows(90, 1000, 6), 9), 10);
  });

  it('a portfolio, and a match that keeps the final sum', () => {
    expect(portfolioDuration([30, 70], [2, 6])).toBeCloseTo(4.8, 12);
    const [short, long] = [[0, 0, 1000], [0, 0, 0, 0, 0, 0, 0, 0, 1000]];
    const w = shareOfLonger(5, 3, 9);
    expect(w).toBeCloseTo(1 / 3, 12);
    const end = (y: number) => ((1 - w) * worthOf(short, y) / worthOf(short, 8) + w * worthOf(long, y) / worthOf(long, 8)) * (1 + y / 100) ** 5;
    expect(end(9)).toBeGreaterThanOrEqual(end(8));
    expect(end(7)).toBeGreaterThanOrEqual(end(8));
    expect(end(9) / end(8)).toBeLessThan(1.002);
  });
});
