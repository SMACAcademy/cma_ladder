import { describe, expect, it } from 'vitest';
import { chanceAtLeast, combine, deviationOfSum, meanOf, revise, sampleChance, varianceOfChances } from '@/engine/strategic/doubt';

describe('several doubts at once', () => {
  const demand = [{ p: 0.4, x: 100 }, { p: 0.6, x: 200 }];
  const margin = [{ p: 0.5, x: 3 }, { p: 0.5, x: 5 }];
  const both = combine([demand, margin], ([d = 0, m = 0]) => d * m);
  it('combines and averages', () => {
    expect(both.map((c) => c.x)).toEqual([300, 500, 600, 1000]);
    expect(both.map((c) => c.p)).toEqual([0.2, 0.2, 0.3, 0.3]);
    expect(meanOf(both)).toBeCloseTo(160 * 4, 9);
    expect(varianceOfChances(demand)).toBeCloseTo(0.24 * 100 ** 2, 9);
    expect(chanceAtLeast(both, 600)).toBeCloseTo(0.6, 9);
  });
  it('revises after a report', () => {
    // 0.3 × 0.8 + 0.7 × 0.1 = 0.31
    const { report, after } = revise([0.3, 0.7], [0.8, 0.1]);
    expect(report).toBeCloseTo(0.31, 9);
    expect(after[0]).toBeCloseTo(24 / 31, 9);
    expect(() => revise([0.3, 0.6], [1, 1])).toThrow(RangeError);
    expect(() => revise([1, 0], [0, 1])).toThrow(RangeError);
  });
  it('samples and sums', () => {
    expect(sampleChance(5, 1, 0.1)).toBeCloseTo(5 * 0.1 * 0.9 ** 4, 12);
    expect(deviationOfSum([30, 40])).toBe(50);
  });
});
