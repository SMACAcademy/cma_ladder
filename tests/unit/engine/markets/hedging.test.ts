import { describe, expect, it } from 'vitest';
import { betaWith, leastVarianceRatio, lotsFor, lotsForBeta, partRemoved, priceAfterHedge, priceAfterRolling, spreadLeft } from '@/engine/markets/hedging';

describe('hedging with futures', () => {
  it('the ratio of least variance leaves less spread than any other', () => {
    const [r, s, f] = [0.8, 6, 8];
    const h = leastVarianceRatio(r, s, f);
    expect(h).toBeCloseTo(0.6, 12);
    for (const other of [0, h - 0.05, h + 0.05, 1]) expect(spreadLeft(r, s, f, h)).toBeLessThan(spreadLeft(r, s, f, other));
    expect(1 - (spreadLeft(r, s, f, h) / s) ** 2).toBeCloseTo(partRemoved(r), 12);
  });
  it('counts lots', () => {
    expect(lotsFor(12_000, 500)).toBe(24);
    expect(lotsFor(12_000, 500, 0.75)).toBe(18);
  });
  it('sets the beta', () => {
    expect(lotsForBeta(5e7, 1.2, 1e6)).toBeCloseTo(-60, 9);
    expect(lotsForBeta(5e7, 1.2, 1e6, 1.5)).toBeCloseTo(15, 9);
    expect(betaWith(5e7, 1.2, 1e6, -20)).toBeCloseTo(0.8, 9);
  });
  it('gives the price after a hedge', () => {
    // Sold at 94 with futures from 103 to 96: 94 + 7.
    expect(priceAfterHedge(94, 103, 96)).toBe(101);
    expect(priceAfterRolling(94, [[103, 99], [100, 96]])).toBe(102);
    expect(priceAfterRolling(94, [[103, 96]])).toBe(priceAfterHedge(94, 103, 96));
  });
});
