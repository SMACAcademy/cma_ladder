import { describe, expect, it } from 'vitest';
import { cheapestThatServes, equalPrice, functionCosts, valueRise, yearlyOwning } from '@/engine/strategic/functionValue';

describe('value as function for its cost', () => {
  it('measures the rise in value', () => {
    // Same function, cost 80 in place of 100: 100/80 = 1.25.
    expect(valueRise(0, -20)).toBeCloseTo(25, 9);
    expect(valueRise(10, 10)).toBeCloseTo(0, 9);
    expect(() => valueRise(0, -100)).toThrow();
  });
  it('shares the cost of parts among functions', () => {
    expect(functionCosts([200, 100], [[50, 50], [0, 100]])).toEqual([100, 200]);
    expect(() => functionCosts([1], [[50, 40]])).toThrow();
  });
  it('finds the cheapest choice that serves', () => {
    const all = [{ cost: 5, results: [10, 1] }, { cost: 9, results: [30, 8] }, { cost: 7, results: [20, 6] }];
    expect(cheapestThatServes(all, [15, 5])).toBe(2);
    expect(cheapestThatServes(all, [40, 5])).toBe(-1);
  });
  it('costs a part over the year, and prices an advantage', () => {
    // 6,000 hours with a life of 1,500: four changes of 100 + 50 + 250.
    expect(yearlyOwning({ price: 100, change: 50, stop: 250, lifeHours: 1500, hours: 6000 })).toBe(1600);
    expect(equalPrice({ rival: 1000, savedAYear: 60, years: 5, extraOnce: 40 })).toBe(1260);
  });
});
