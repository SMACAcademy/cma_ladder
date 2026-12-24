import { describe, expect, it } from 'vitest';
import { balances, counterRun, drawn, expectedValue, freshRun, rangesOf, stockCost, stockRun } from '@/engine/operations/simulation';

const VALUES = [10, 20, 30, 40];
const CHANCES = [15, 40, 30, 15];

describe('simulation with given random numbers', () => {
  it('shares out the numbers 00 to 99 without gap or overlap', () => {
    expect(rangesOf(CHANCES)).toEqual([{ from: 0, to: 14 }, { from: 15, to: 54 }, { from: 55, to: 84 }, { from: 85, to: 99 }]);
    const all = drawn(VALUES, CHANCES, Array.from({ length: 100 }, (_, i) => i));
    VALUES.forEach((v, i) => expect(all.filter((x) => x === v)).toHaveLength(CHANCES[i]!));
    expect(all.reduce((a, b) => a + b, 0) / 100).toBeCloseTo(expectedValue(VALUES, CHANCES), 10);
    expect(drawn(VALUES, CHANCES, [14, 15, 84, 85])).toEqual([10, 20, 30, 40]);
    expect(() => rangesOf([50, 40])).toThrow(RangeError);
    expect(() => drawn(VALUES, CHANCES, [100])).toThrow(RangeError);
  });

  it('sells fresh goods day by day', () => {
    // 30 bought at ₹ 6, sold at ₹ 10, left over at ₹ 2, ₹ 1 of goodwill for each customer sent away.
    const run = freshRun(30, [20, 40, 30], { price: 10, cost: 6, scrap: 2, goodwill: 1 });
    expect(run.map((d) => [d.sold, d.left, d.short, d.profit])).toEqual([[20, 10, 0, 40], [30, 0, 10, 110], [30, 0, 0, 120]]);
  });

  it('gives an order at the level, once, and receives it after the lead time', () => {
    const run = stockRun({ start: 20, level: 8, quantity: 25, lead: 1 }, [7, 6, 5, 4, 9, 10]);
    expect(run.map((d) => [d.received, d.open, d.short, d.close, d.ordered])).toEqual([
      [0, 20, 0, 13, false], [0, 13, 0, 7, true], [0, 7, 0, 2, false], [25, 27, 0, 23, false], [0, 23, 0, 14, false], [0, 14, 0, 4, true],
    ]);
    expect(stockCost(run, { keep: 2, order: 50, short: 10 })).toBe(2 * 63 + 100);
    const thin = stockRun({ start: 5, level: 4, quantity: 10, lead: 1 }, [3, 6, 2]);
    expect(thin.map((d) => [d.short, d.close])).toEqual([[0, 2], [4, 0], [0, 8]]);
  });

  it('works a counter by the clock', () => {
    const run = counterRun([2, 3, 8, 1], [6, 4, 3, 5]);
    expect(run.map((v) => [v.arrive, v.start, v.end, v.wait, v.idle])).toEqual([[2, 2, 8, 0, 2], [5, 8, 12, 3, 0], [13, 13, 16, 0, 1], [14, 16, 21, 2, 0]]);
    // The clock ends when all work and all idle time are done.
    expect(run.reduce((a, v) => a + v.idle, 0) + 18).toBe(21);
  });

  it('carries a cash balance forward', () => expect(balances(50, [30, 20, 60], [40, 70, 20])).toEqual([40, -10, 30]));
});
