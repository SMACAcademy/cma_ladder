import { describe, expect, it } from 'vitest';
import { changes, closingStocks, dailyRate, levelRate, openingNeeded, planCost } from '@/engine/operations/aggregate';

const demand = [400, 900, 700, 200];

describe('aggregate planning', () => {
  it('level output meets the demand of the whole year', () => {
    expect(levelRate(demand)).toBe(550);
    expect(closingStocks([550, 550, 550, 550], demand)).toEqual([150, -200, -350, 0]);
    expect(levelRate(demand, 100, 200)).toBe(575);
    expect(closingStocks([575, 575, 575, 575], demand, 100).at(-1)).toBe(200);
  });

  it('the smallest opening stock leaves no shortage, and one unit less does', () => {
    const level = [550, 550, 550, 550];
    const s = openingNeeded(level, demand);
    expect(s).toBe(350);
    expect(Math.min(...closingStocks(level, demand, s))).toBe(0);
    expect(Math.min(...closingStocks(level, demand, s - 1))).toBe(-1);
  });

  it('changes count from the rate before the plan', () => {
    expect(changes(demand, 500)).toEqual({ up: 500, down: 100 + 200 + 500 });
    expect(changes([5, 5, 5], 5)).toEqual({ up: 0, down: 0 });
  });

  it('plan costs add up from their three parts', () => {
    // Chase: 500 up at 10, 800 down at 5. Level: 50 up at 10; stock 150 at 3; 550 owed at 8.
    expect(planCost(demand, demand, { up: 10, down: 5, hold: 3 }, 500)).toEqual({ change: 9000, hold: 0, owe: 0, total: 9000 });
    expect(planCost([550, 550, 550, 550], demand, { up: 10, down: 5, hold: 3, owe: 8 }, 500)).toEqual({ change: 500, hold: 450, owe: 4400, total: 5350 });
  });

  it('daily rate over months of different length', () => {
    expect(dailyRate([2000, 1800, 2200], [22, 18, 20])).toBe(100);
  });
});
