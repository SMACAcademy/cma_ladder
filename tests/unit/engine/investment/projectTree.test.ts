import { describe, expect, it } from 'vitest';
import { bestWay, cash, chance, choice, stop, treeEnds, worthByYearOfSale, worthToday } from '@/engine/investment/projectTree';

const fs = [0.9, 0.8];
/** Pay 100. Year 1: 80 or 20. After 20: sell for 60, or go on for 70 or 10. After 80: 90 for sure. */
const later = choice(['sell', cash(1, 60)], ['go on', chance([0.5, cash(2, 70)], [0.5, cash(2, 10)])]);
const tree = cash(0, -100, chance([0.6, cash(1, 80, cash(2, 90))], [0.4, cash(1, 20, later)]));

describe('trees over several years', () => {
  it('works back in money of today', () => {
    expect(worthToday(later, fs)).toBeCloseTo(54, 9);
    expect(bestWay(later, fs)).toBe('sell');
    expect(worthToday(tree, fs)).toBeCloseTo(-100 + 0.6 * (72 + 72) + 0.4 * (18 + 54), 9);
  });
  it('lists the ends of the best plan', () => {
    const ends = treeEnds(tree, fs);
    expect(ends).toEqual([{ p: 0.6, x: 44 }, { p: 0.4, x: -28 }]);
    expect(ends.reduce((a, e) => a + e.p * e.x, 0)).toBeCloseTo(worthToday(tree, fs), 9);
  });
  it('knows ties, single steps and missing factors', () => {
    expect(bestWay(choice(['a', cash(0, 5)], ['b', cash(0, 5)]), fs)).toBeUndefined();
    expect(bestWay(stop, fs)).toBeUndefined();
    expect(() => worthToday(cash(3, 1), fs)).toThrow(RangeError);
    expect(() => chance([0.5, stop])).toThrow(RangeError);
    expect(() => choice()).toThrow(RangeError);
  });
  it('finds the worth for each year of sale', () => {
    expect(worthByYearOfSale(100, [50, 40], [70, 30], fs)).toEqual([8, 1]);
    expect(() => worthByYearOfSale(1, [1], [], fs)).toThrow(RangeError);
  });
});
