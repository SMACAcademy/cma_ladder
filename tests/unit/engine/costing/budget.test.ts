import { describe, expect, it } from 'vitest';
import { allowance, cashBalances, controlRatios, inputFor, productionPlan, splitByShare, splitCost, spread, toSupply } from '@/engine/costing/budget';

describe('flexible budgets', () => {
  it('splits a semi-variable cost from two levels and gives the allowance at a third', () => {
    const line = splitCost({ activity: 60, cost: 47_000 }, { activity: 90, cost: 62_000 });
    expect(line).toEqual({ fixed: 17_000, variable: 500 });
    expect(allowance(line, 75)).toBe(54_500); // half way between 47,000 and 62,000
    expect(splitCost({ activity: 90, cost: 62_000 }, { activity: 60, cost: 47_000 })).toEqual(line);
  });
  it('splits by a stated share', () => {
    expect(splitByShare(50_000, 1000, 40)).toEqual({ fixed: 20_000, variable: 30 });
    expect(allowance(splitByShare(50_000, 1000, 100), 700)).toBe(50_000);
    expect(allowance(splitByShare(50_000, 1000, 0), 700)).toBe(35_000);
  });
  it('refuses equal levels and costs that fall as activity grows', () => {
    expect(() => splitCost({ activity: 60, cost: 1 }, { activity: 60, cost: 2 })).toThrow(RangeError);
    expect(() => splitCost({ activity: 60, cost: 9000 }, { activity: 80, cost: 7000 })).toThrow(RangeError);
  });
  it('control ratios: 1,000 hours budgeted, 900 worked, output worth 990', () => {
    const r = controlRatios({ budgeted: 1000, worked: 900, standard: 990 });
    expect([r.activity, r.capacity, r.efficiency].map((x) => Math.round(x * 100) / 100)).toEqual([99, 90, 110]);
    expect((r.capacity * r.efficiency) / 100).toBeCloseTo(r.activity, 9);
  });
});

describe('functional budgets', () => {
  it('units to make or buy, and a plan in which all stock is accounted for', () => {
    expect(toSupply(8000, 1500, 2100)).toBe(8600);
    const sales = [4000, 5000, 6000, 4400];
    const made = productionPlan(sales, 25);
    expect(made).toEqual([4250, 5250, 5600]);
    expect(1000 + 15_100 - 15_000).toBe(1100); // opening + made − sold = a quarter of 4,400
    expect(productionPlan(sales, 25, 700)[0]).toBe(4550);
    expect(() => toSupply(100, 500, 50)).toThrow(RangeError);
  });
  it('input before a loss', () => {
    expect(inputFor(1900, 5)).toBeCloseTo(2000, 9);
    expect(() => inputFor(10, 100)).toThrow(RangeError);
  });
});

describe('cash budgets', () => {
  it('spreads billings over later months', () => {
    expect(spread([1000, 2000, 3000], [20, 50, 30])).toEqual([200, 900, 1900]);
    expect(spread([1000, 2000, 3000], [0, 100])).toEqual([0, 1000, 2000]);
  });
  it('carries the balance forward, through a shortfall', () => {
    expect(cashBalances(500, [{ receipts: 900, payments: 1600 }, { receipts: 1200, payments: 400 }])).toEqual([-200, 600]);
  });
});
