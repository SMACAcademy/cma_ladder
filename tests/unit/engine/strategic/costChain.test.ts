import { describe, expect, it } from 'vitest';
import { experiencedCost, extraPriceNeeded, idleCost, sharedPrice, loadForCost } from '@/engine/strategic/costChain';

describe('two chains side by side', () => {
  it('splits off the cost of idle plant', () => {
    // 69,00,000 over 50,000 units is 138, over 75,000 units 92.
    expect(idleCost(138, 50, 75)).toBeCloseTo(69_00_000 / 50_000 - 69_00_000 / 75_000, 9);
    expect(idleCost(100, 80, 80)).toBe(0);
    expect(() => idleCost(1, 0, 50)).toThrow();
  });
  it('follows experience and the use of plant', () => {
    expect(experiencedCost(500, 80, 2)).toBeCloseTo(320, 9);
    // 60 variable + 24,00,000 / 80,000 = 90.
    expect(loadForCost({ target: 90, variable: 60, fixed: 24_00_000, capacity: 1_00_000 })).toBeCloseTo(80, 9);
    expect(() => loadForCost({ target: 60, variable: 60, fixed: 1, capacity: 1 })).toThrow();
  });
  it('shares a saving and keeps a profit', () => {
    const price = sharedPrice(100, 6, 16);
    expect(price - 100 - 6).toBe(100 + 16 - price);
    const extra = extraPriceNeeded({ contribution: 50, units: 1000, unitsAfter: 800, extraUnit: 20, extraFixed: 8000 });
    expect(800 * (50 + extra - 20) - 8000).toBeCloseTo(50_000, 9);
  });
});
