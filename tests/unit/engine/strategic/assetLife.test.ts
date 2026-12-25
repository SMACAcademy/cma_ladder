import { describe, expect, it } from 'vitest';
import { costOfKeeping, costToday, equalYearly, factorSum, yearsToKeep } from '@/engine/strategic/assetLife';

describe('the life of a machine', () => {
  const f = [0.909, 0.826, 0.751];
  it('cost in today’s money', () => {
    // 1,000 + 200 × 2.486 + 100 × 0.826 − 300 × 0.751 = 1,354.50
    expect(costToday({ price: 1000, running: [200, 200, 200], single: { 2: 100 }, end: 300 }, f)).toBeCloseTo(1354.5, 9);
    expect(costToday({ price: 1000, running: [200, 200, 200], end: -300 }, f)).toBeCloseTo(1000 + 497.2 + 225.3, 9);
    expect(() => costToday({ price: 1, running: [1, 1, 1, 1], end: 0 }, f)).toThrow(RangeError);
  });
  it('an equal sum for each year', () => {
    expect(factorSum(f, 3)).toBeCloseTo(2.486, 9);
    expect(equalYearly({ price: 2486, running: [10, 10, 10], end: 0 }, f)).toBeCloseTo(1010, 9);
  });
  it('one more year with the old machine', () => {
    // 40,000 with interest of 15% is 46,000; upkeep 10,000; sold for 25,000 a year later.
    expect(costOfKeeping(40000, 25000, 10000, 15)).toBeCloseTo(31000, 6);
    expect(yearsToKeep([20, 25, 31, 40], 30)).toBe(2);
    expect(yearsToKeep([35, 20], 30)).toBe(0);
    expect(yearsToKeep([10, 20], 30)).toBe(2);
  });
});
