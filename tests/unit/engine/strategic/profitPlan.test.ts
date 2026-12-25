import { describe, expect, it } from 'vitest';
import { costAtEfficiency, planProfit, unitsForGoal } from '@/engine/strategic/profitPlan';

const plan = { units: 20_000, price: 250, variable: 170, fixed: 1_000_000 };

describe('a plan and its goal', () => {
  it('gives the profit of the plan', () => {
    expect(planProfit(plan)).toBe(600_000);
    expect(planProfit({ ...plan, units: 19_000, price: 270 })).toBe(900_000);
  });
  it('finds the units for a goal, with and without a step', () => {
    expect(unitsForGoal(plan, 900_000)).toBe(23_750);
    const units = unitsForGoal(plan, 900_000, { limit: 22_000, extra: 100_000 });
    expect(units).toBe(25_000);
    expect(planProfit({ ...plan, units }) - 100_000).toBe(900_000);
    expect(unitsForGoal(plan, 700_000, { limit: 22_000, extra: 100_000 })).toBe(21_250);
  });
  it('turns a better pace into wages', () => {
    expect(costAtEfficiency(480_000, 80, 96)).toBeCloseTo(400_000, 6);
  });
  it('refuses figures that make no sense', () => {
    expect(() => planProfit({ ...plan, fixed: -1 })).toThrow(RangeError);
    expect(() => unitsForGoal({ ...plan, variable: 250 }, 1)).toThrow(RangeError);
    expect(() => costAtEfficiency(1, 0, 90)).toThrow(RangeError);
  });
});
