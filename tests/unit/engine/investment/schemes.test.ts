import { describe, expect, it } from 'vitest';
import { breakEvenAssets, expectedLag, fairValue, largestFall, riseNeeded, rolling, totalIndexReturn, turnover, yearlyGrowth, yearlyTrackingError } from '@/engine/investment/schemes';

describe('returns and falls of a scheme', () => {
  it('growth and rolling periods', () => {
    expect(yearlyGrowth(100, 121, 2)).toBeCloseTo(10, 9);
    expect(rolling([100, 110, 121, 108.9], 2).map((x) => Math.round(x * 100) / 100)).toEqual([10, -0.5]);
    expect(rolling([10, 11, 12, 13], 3)).toHaveLength(1);
  });
  it('falls and the rise after them', () => {
    expect(largestFall([100, 120, 90, 130, 104])).toBeCloseTo(25, 9);
    expect(largestFall([10, 11, 12])).toBe(0);
    expect(riseNeeded(20)).toBeCloseTo(25, 9);
  });
});

describe('index and costs', () => {
  it('dividends, lag and tracking error', () => {
    expect(totalIndexReturn(20_000, 21_600, 280)).toBeCloseTo(9.4, 9);
    // 3% cash at 6% while the index makes 16%: 0.3 points, with expenses of 0.4: 0.7.
    expect(expectedLag(16, 0.4, 3, 6)).toBeCloseTo(0.7, 9);
    expect(yearlyTrackingError([1, -1, 1, -1], 12, false)).toBeCloseTo(Math.sqrt(12), 9);
    expect(yearlyTrackingError([0.3, 0.3, 0.3], 12)).toBeCloseTo(0, 9);
  });
  it('turnover, fair value, break-even', () => {
    expect(turnover(300, 240, 200)).toBeCloseTo(1.2, 9);
    expect(fairValue(80, 6, 20)).toBeCloseTo(49.5, 9);
    expect(fairValue(80, -5, 20)).toBeCloseTo(36, 9);
    expect(breakEvenAssets(6, 0.75, 0.25)).toBeCloseTo(1200, 9);
  });
});
