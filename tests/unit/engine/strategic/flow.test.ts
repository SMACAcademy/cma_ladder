import { describe, expect, it } from 'vitest';
import { bestLevel, flowTime, levelCost, onTheRoad, passes, peopleNeeded } from '@/engine/strategic/flow';

describe('a process and a chain in figures', () => {
  it('adds groups and takes the longest step within a group', () => {
    expect(flowTime([[2], [3, 5], [1]])).toBe(8);
  });
  it('counts the passes of cases that come back', () => {
    // 100 + 20 + 4 + 0.8 + … = 125 passes for 100 cases.
    let [sum, left] = [0, 1];
    for (let i = 0; i < 60; i++) { sum += left; left *= 0.2; }
    expect(passes(20)).toBeCloseTo(sum, 9);
    expect(passes(0)).toBe(1);
    expect(() => passes(100)).toThrow();
  });
  it('rounds people up', () => {
    // 100 cases × 12 minutes × 1.25 = 1,500 minutes: 3.57 days of 420 minutes.
    expect(peopleNeeded({ cases: 100, minutes: 12, backPct: 20, minutesADay: 420 })).toBe(4);
    expect(peopleNeeded({ cases: 100, minutes: 21, backPct: 0, minutesADay: 420 })).toBe(5);
  });
  it('finds the capital on the road', () => {
    expect(onTheRoad(3_600_000, 9)).toBe(90_000);
  });
  it('weighs stock against lost sales', () => {
    const levels = [{ stock: 100, missed: 90 }, { stock: 200, missed: 30 }, { stock: 300, missed: 20 }];
    expect(levels.map((l) => levelCost(l, 10, 50))).toEqual([5500, 3500, 4000]);
    expect(bestLevel(levels, 10, 50)).toBe(1);
  });
});
