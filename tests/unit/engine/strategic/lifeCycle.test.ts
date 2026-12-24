import { describe, expect, it } from 'vitest';
import { lifeResult, phaseProfit, repairsIn, runningTotals, turnsPositive } from '@/engine/strategic/lifeCycle';

describe('the life of a product', () => {
  it('one statement for all phases', () => {
    const a = { units: 100, price: 50, variable: 30, other: 1500 };
    const b = { units: 300, price: 40, variable: 25, other: 1000 };
    expect(phaseProfit(a)).toBe(500);
    // 500 + 3,500 less 2,000 before and 400 after.
    expect(lifeResult(2000, [a, b], 400)).toEqual({ units: 400, sales: 17000, cost: 15400, profit: 1600 });
  });
  it('the period in which the money is back', () => {
    expect(runningTotals([-100, 40, 70, -20])).toEqual([-100, -60, 10, -10]);
    expect(turnsPositive([-100, 40, 60, 5])).toBe(2);
    // It turns red again in the third period and is back in the fourth.
    expect(turnsPositive([-100, 120, -30, 20])).toBe(3);
    expect(turnsPositive([-100, 40])).toBe(-1);
  });
  it('repairs follow the age of the units', () => {
    expect(repairsIn(0, [1000, 2000], [2, 5])).toBe(20);
    expect(repairsIn(1, [1000, 2000], [2, 5])).toBe(90);
    expect(repairsIn(2, [1000, 2000], [2, 5])).toBe(100);
  });
});
