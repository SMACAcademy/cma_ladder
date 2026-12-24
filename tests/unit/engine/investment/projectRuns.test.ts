import { describe, expect, it } from 'vitest';
import { chanceBelow, levelRun, linkedDraw, lossWhenItLoses, picture, reachedBy, taxedRun, yearsRun } from '@/engine/investment/projectRuns';

describe('runs of a project', () => {
  it('values one run by hand', () => {
    expect(levelRun(100, 30, 5, 10)).toBeCloseTo(13.73, 10);
    expect(yearsRun(50, [20, 30, 25], 10)).toBeCloseTo(20 * 0.909 + 30 * 0.826 + 25 * 0.751 - 50, 10);
    // Tax of 25% on 30 − 20.
    expect(taxedRun(100, 30, 5, 10, 25)).toBeCloseTo(27.5 * 3.791 - 100, 10);
    expect(taxedRun(100, 30, 5, 10, 0)).toBeCloseTo(levelRun(100, 30, 5, 10), 10);
  });

  it('sums up the runs', () => {
    const p = picture([10, -6, 14, 2]);
    expect(p.mean).toBe(5);
    expect(p.spread).toBeCloseTo(Math.sqrt((25 + 121 + 81 + 9) / 4), 10);
    expect(p.relative).toBeCloseTo(p.spread / 5, 10);
    expect(p.losses).toBe(25);
    expect(picture([10, -6, 14, 2], true).spread).toBeCloseTo(Math.sqrt(236 / 3), 10);
    expect(lossWhenItLoses([10, -6, 14, -2])).toBe(4);
  });

  it('finds the result that most runs reach', () => {
    const xs = [5, 1, 9, 3, 7, 2, 8, 4, 10, 6];
    expect(reachedBy(xs, 90)).toBe(2);
    expect(reachedBy(xs, 100)).toBe(1);
    expect(xs.filter((x) => x >= reachedBy(xs, 70))).toHaveLength(7);
    expect(() => reachedBy(xs, 95)).toThrow(RangeError);
  });

  it('reads a chance from the normal curve', () => {
    expect(chanceBelow(0, 10, 10)).toBeCloseTo(15.87, 2);
    expect(chanceBelow(10, 10, 10)).toBeCloseTo(50, 10);
  });

  it('draws the second factor from the row of the first', () => {
    const first = { values: [100, 200], chances: [40, 60] };
    const second = { values: [5, 8], chances: [[70, 30], [20, 80]] };
    expect(linkedDraw({ ...first, number: 39 }, { ...second, number: 69 })).toEqual([100, 5]);
    expect(linkedDraw({ ...first, number: 40 }, { ...second, number: 69 })).toEqual([200, 8]);
    expect(linkedDraw({ ...first, number: 99 }, { ...second, number: 19 })).toEqual([200, 5]);
  });
});
