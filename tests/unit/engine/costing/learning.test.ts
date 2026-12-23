import { describe, expect, it } from 'vitest';
import { averageTime, extraTime, learningFactor, learningIndex, totalTime } from '@/engine/costing/learning';

describe('learning curve, cumulative average time', () => {
  it('lowers the average to the rate at each doubling', () => {
    expect([1, 2, 4, 8].map((x) => averageTime(1000, x, 80))).toEqual([1000, 800, 640.0000000000001, 512.0000000000001]);
    expect([1, 2, 4, 8].map((x) => Math.round(totalTime(1000, x, 80)))).toEqual([1000, 1600, 2560, 4096]);
  });

  it('finds the index and the factor between doublings', () => {
    // log 0.8 = −0.09691 and log 2 = 0.30103.
    expect(learningIndex(80)).toBeCloseTo(-0.09691 / 0.30103, 4);
    expect(learningIndex(100)).toBeCloseTo(0, 12);
    // 3^−0.32193 = 0.7021
    expect(learningFactor(3, 80)).toBeCloseTo(0.7021, 4);
    for (const x of [1, 2, 3, 5, 7, 12]) expect(learningFactor(2 * x, 75) / learningFactor(x, 75)).toBeCloseTo(0.75, 10);
  });

  it('gives the time of later units as a difference of totals', () => {
    expect(extraTime(1000, 1, 1, 80)).toBeCloseTo(600, 8);
    expect(extraTime(1000, 2, 2, 80)).toBeCloseTo(960, 8);
    expect(extraTime(1000, 0, 4, 80)).toBeCloseTo(2560, 8);
    expect(extraTime(500, 3, 4, 100)).toBeCloseTo(2000, 8);
  });

  it('refuses rates that make no sense', () => {
    expect(() => learningIndex(50)).toThrow(RangeError);
    expect(() => learningIndex(101)).toThrow(RangeError);
    expect(() => totalTime(0, 2, 80)).toThrow(RangeError);
    expect(() => learningFactor(0, 80)).toThrow(RangeError);
  });
});
