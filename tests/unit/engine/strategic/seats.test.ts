import { describe, expect, it } from 'vitest';
import { bestOverbooking, expectedFrom, overbookingCost, placesToKeep } from '@/engine/strategic/seats';

describe('places kept for the full price', () => {
  const blocks = [0.95, 0.85, 0.7, 0.55, 0.3].map((chance) => ({ places: 5, chance }));
  it('keeps the number that no other number beats', () => {
    for (const [low, full] of [[800, 1400], [500, 1400], [1300, 1400], [100, 1400]] as const) {
      const kept = placesToKeep(blocks, low, full);
      const best = expectedFrom(blocks, 40, kept, low, full);
      for (let y = 0; y <= 25; y += 1) expect(expectedFrom(blocks, 40, y, low, full)).toBeLessThanOrEqual(best + 1e-9);
    }
    expect(placesToKeep(blocks, 800, 1400)).toBe(15);
    // 25 × 800 + 5 × (0.95 + 0.85 + 0.70) × 1,400
    expect(expectedFrom(blocks, 40, 15, 800, 1400)).toBeCloseTo(37_500, 6);
  });
});

describe('overbooking', () => {
  const chances = [0.2, 0.3, 0.3, 0.2];
  it('weighs empty places against people refused', () => {
    expect([0, 1, 2, 3].map((x) => Math.round(overbookingCost(chances, x, 1400, 2100)))).toEqual([2100, 1400, 1750, 3150]);
    expect(bestOverbooking(chances, 1400, 2100)).toBe(1);
    expect(bestOverbooking(chances, 1400, 100_000)).toBe(0);
    expect(bestOverbooking(chances, 100_000, 100)).toBe(3);
  });
  it('agrees with the usual rule: go on while the chance of more no-shows is above refused ÷ (empty + refused)', () => {
    for (const [e, r] of [[1000, 500], [1000, 1100], [700, 2900], [2000, 900]] as const) {
      let x = 0;
      while (x < 3 && chances.slice(x + 1).reduce((a, b) => a + b, 0) > r / (e + r)) x += 1;
      expect(bestOverbooking(chances, e, r)).toBe(x);
    }
  });
});
