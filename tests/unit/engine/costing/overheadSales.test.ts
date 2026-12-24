import { describe, expect, it } from 'vitest';
import { fixedOverhead, revisedUnits, salesVariances, variableOverhead } from '@/engine/costing/overheadSales';

describe('overhead variances', () => {
  it('variable: a case worked by hand', () => {
    // 900 units of 4 h at 15; 3,750 h worked; 59,100 spent.
    expect(variableOverhead({ rate: 15, standardHours: 3600, hoursWorked: 3750, actual: 59_100 })).toEqual({ cost: -5100, expenditure: -2850, efficiency: -2250 });
  });

  it('fixed: parts add up, with and without a change in the days', () => {
    // Budget 25 days of 200 h at 12 = 60,000; 24 days, 4,700 h worked, output worth 4,900 h, 61,500 spent.
    const v = fixedOverhead({ rate: 12, budgetedHours: 5000, possibleHours: 4800, hoursWorked: 4700, standardHours: 4900, actual: 61_500 });
    expect(v).toEqual({ budget: 60_000, absorbed: 58_800, cost: -2700, expenditure: -1500, volume: -1200, efficiency: 2400, capacity: -1200, calendar: -2400 });
    expect(v.efficiency + v.capacity + v.calendar).toBe(v.volume);
    expect(v.expenditure + v.volume).toBe(v.cost);
    expect(fixedOverhead({ rate: 12, budgetedHours: 5000, hoursWorked: 4700, standardHours: 4900, actual: 61_500 })).toMatchObject({ calendar: 0, capacity: -3600, volume: -1200 });
  });

  it('refuses a figure below zero', () => {
    expect(() => variableOverhead({ rate: -1, standardHours: 1, hoursWorked: 1, actual: 1 })).toThrow(RangeError);
  });
});

describe('sales variances', () => {
  const lines = [
    { budgeted: 600, price: 50, sold: 500, actualPrice: 52, cost: 40 },
    { budgeted: 400, price: 80, sold: 700, actualPrice: 77, cost: 60 },
  ];
  it('by value and by margin, worked by hand', () => {
    expect(revisedUnits(lines)).toEqual([720, 480]);
    const v = salesVariances(lines);
    expect(v.price).toBe(1000 - 2100);
    // At budgeted prices: budget 62,000; sold 81,000; 1,200 units in the budgeted mix 74,400.
    expect(v.value).toEqual({ budget: 62_000, standard: 81_000, volume: 19_000, mix: 6600, quantity: 12_400, total: 17_900 });
    // At margins 10 and 20: budget 14,000; sold 19,000; budgeted mix 16,800.
    expect(v.margin).toEqual({ budget: 14_000, standard: 19_000, volume: 5000, mix: 2200, quantity: 2800, total: 3900 });
  });
  it('refuses an empty budget', () => {
    expect(() => revisedUnits([{ budgeted: 0, price: 1, sold: 1, actualPrice: 1, cost: 0 }])).toThrow(RangeError);
  });
});
