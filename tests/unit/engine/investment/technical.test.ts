import { describe, expect, it } from 'vitest';
import { breadthLine, exponentialAverages, measuredTarget, nextExponential, onBalanceVolume, relativeChange, risesAndFalls, simpleAverages, smoothed, smoothing, stochastic, strengthIndex, tradesNet } from '@/engine/investment/technical';

describe('technical figures', () => {
  it('moving averages', () => {
    expect(simpleAverages([10, 12, 14, 16, 18], 3)).toEqual([12, 14, 16]);
    expect(smoothing(9)).toBeCloseTo(0.2, 12);
    expect(nextExponential(100, 110, 9)).toBeCloseTo(102, 12);
    expect(exponentialAverages(100, [110, 102], 9)).toEqual([expect.closeTo(102, 9), expect.closeTo(102, 9)]);
    // The weights of an exponential average add to one: a flat price keeps it where it is.
    expect(exponentialAverages(50, [50, 50, 50], 5)).toEqual([50, 50, 50]);
  });

  it('relative strength index', () => {
    const { rises, falls } = risesAndFalls([100, 104, 103, 108, 106]);
    expect([rises, falls]).toEqual([9, 3]);
    expect(strengthIndex(9, 3)).toBeCloseTo(75, 9);
    expect(strengthIndex(2, 2)).toBe(50);
    expect(strengthIndex(2, 0)).toBe(100);
    expect(strengthIndex(0, 2)).toBe(0);
    expect(smoothed(2, 16, 14)).toBeCloseTo(3, 9);
  });

  it('stochastic, volume and breadth', () => {
    expect(stochastic(115, [110, 120], [100, 104])).toBe(75);
    expect(onBalanceVolume(500, [10, 11, 11, 9], [0, 100, 70, 40])).toBe(560);
    expect(breadthLine(1000, [900, 700], [600, 1100])).toBe(900);
    expect(relativeChange(10, 25)).toBeCloseTo(-12, 9);
    expect(relativeChange(-4, -20)).toBeCloseTo(20, 9);
  });

  it('target and trades', () => {
    expect(measuredTarget(300, 260)).toBe(220);
    expect(tradesNet([[100, 110], [120, 115]], 1)).toBeCloseTo(5 - 4.45, 9);
    expect(tradesNet([[100, 110]], 0)).toBe(10);
  });
});
