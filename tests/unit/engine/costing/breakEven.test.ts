import { describe, expect, it } from 'vitest';
import { breakEvensInSteps, pathBreakEven, profitPath, unitsAtTwoRates } from '@/engine/costing/breakEven';

describe('break-even with steps and slopes', () => {
  it('keeps only the points that lie in their own range', () => {
    // 60,000 / 20 = 3,000 in the first range; 1,10,000 / 20 = 5,500 in the second; 1,60,000 / 20 = 8,000 is below 9,000.
    const ranges = [{ upTo: 4000, fixed: 60_000 }, { upTo: 9000, fixed: 110_000 }, { upTo: 12_000, fixed: 160_000 }];
    expect(breakEvensInSteps(ranges, 20)).toEqual([3000, 5500]);
    // At 14 a unit the first range ends too soon: 60,000 / 14 = 4,285.7.
    expect(breakEvensInSteps(ranges, 14).map(Math.round)).toEqual([7857, 11_429]);
    expect(breakEvensInSteps([{ upTo: 100, fixed: 1000 }], 10)).toEqual([100]);
    expect(() => breakEvensInSteps([{ upTo: 100, fixed: 1 }, { upTo: 100, fixed: 2 }], 1)).toThrow(RangeError);
    expect(() => breakEvensInSteps(ranges, 0)).toThrow(RangeError);
  });

  it('finds units when later units contribute less', () => {
    // 2,000 x 30 = 60,000 of 90,000; the other 30,000 at 20 a unit takes 1,500.
    expect(unitsAtTwoRates(90_000, { units: 2000, contribution: 30 }, 20)).toBe(3500);
    expect(unitsAtTwoRates(90_000, { units: 2000, contribution: 30 }, 20, 10_000)).toBe(4000);
    expect(unitsAtTwoRates(45_000, { units: 2000, contribution: 30 }, 20)).toBe(1500);
    expect(() => unitsAtTwoRates(90_000, { units: 2000, contribution: 30 }, 0)).toThrow(RangeError);
  });

  it('draws the richest product first', () => {
    const products = [{ sales: 200, contribution: 40 }, { sales: 100, contribution: 50 }, { sales: 100, contribution: 30 }];
    expect(profitPath(products, 65)).toEqual([{ sales: 0, profit: -65 }, { sales: 100, profit: -15 }, { sales: 200, profit: 15 }, { sales: 400, profit: 55 }]);
    expect(pathBreakEven(products, 65)).toBe(150);
    expect(pathBreakEven(products, 80)).toBe(200);
    expect(pathBreakEven(products, 200)).toBeUndefined();
  });
});
