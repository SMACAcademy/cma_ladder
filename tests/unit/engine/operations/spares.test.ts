import { describe, expect, it } from 'vitest';
import { chanceOfAtLeast, chanceTable, costOfSpares, levelThatPays, sparesWithMachine, stockForLevel } from '@/engine/operations/spares';

describe('spare parts', () => {
  it('service level that pays', () => {
    expect(levelThatPays(900, 100)).toBeCloseTo(0.9, 12);
    expect(levelThatPays(1, 1)).toBe(0.5);
    expect(() => levelThatPays(0, 5)).toThrow(RangeError);
  });

  it('chances of a printed table for an average of 5, and the stock for 90%', () => {
    const t = chanceTable(5, 10);
    expect(t).toEqual([0.007, 0.04, 0.125, 0.265, 0.44, 0.616, 0.762, 0.867, 0.932, 0.968, 0.986]);
    expect(stockForLevel(t, 0.9)).toBe(8);
    expect(stockForLevel(t, 0.867)).toBe(7);
    expect(() => stockForLevel(t, 0.99)).toThrow(RangeError);
    expect(() => chanceTable(0, 4)).toThrow(RangeError);
  });

  it('parts bought with the machine: the rule finds the lowest expected cost', () => {
    const chances = [0.55, 0.25, 0.12, 0.06, 0.02];
    expect(chanceOfAtLeast(chances, 2)).toBeCloseTo(0.2, 12);
    for (const [price, loss] of [[10, 100], [30, 100], [50, 100], [5, 100], [1, 100]] as const) {
      const n = sparesWithMachine(chances, price, loss);
      const costs = [0, 1, 2, 3, 4].map((k) => costOfSpares(chances, k, price, loss));
      expect(costs[n]).toBeCloseTo(Math.min(...costs), 9);
    }
    expect(sparesWithMachine(chances, 10, 100)).toBe(2);
    expect(sparesWithMachine(chances, 50, 100)).toBe(0);
  });
});
