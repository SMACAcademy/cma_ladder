import { describe, expect, it } from 'vitest';
import { bestControl, costToBeExpected, fixedForBreakEven, lossThatUndoes, yearlyProfit } from '@/engine/strategic/costProgramme';

describe('judging a cost programme', () => {
  it('finds the level of control that costs least in all', () => {
    // Totals 95, 80, 78, 88.
    expect(bestControl([{ control: 5, loss: 90 }, { control: 20, loss: 60 }, { control: 40, loss: 38 }, { control: 70, loss: 18 }])).toBe(2);
  });
  it('finds the loss of sales that undoes a saving', () => {
    // 1,000 units at 40 give 40,000; 800 units at 50 give the same.
    expect(lossThatUndoes(10, 40)).toBeCloseTo(20, 12);
    expect(() => lossThatUndoes(0, 40)).toThrow();
  });
  it('finds fixed costs, expected cost and profit', () => {
    expect(fixedForBreakEven(5000, 30)).toBe(150_000);
    expect(costToBeExpected({ variable: 60, priceChange: -4, fixed: 100_000, units: 5000 })).toBe(76);
    expect(yearlyProfit({ units: 100, price: 9, variable: 5, fixed: 150 })).toBe(250);
  });
});
