import { describe, expect, it } from 'vitest';
import { totalTime } from '@/engine/costing/learning';
import { afterBreak, apart, rateBetween, unitTime, untilPlateau } from '@/engine/costing/learningPlans';

describe('plans on a learning curve', () => {
  it('finds the rate from any two records', () => {
    expect(rateBetween(1, 1000, 2, 800)).toBeCloseTo(80, 9);
    expect(rateBetween(10, 100, 40, 81)).toBeCloseTo(90, 9);
    // 14 units in 240 hours after a first one of 40: close to 80%.
    expect(rateBetween(1, 40, 14, 240 / 14)).toBeCloseTo(80.05, 1);
    for (const rate of [70, 85, 95]) expect(rateBetween(3, totalTime(500, 3, rate) / 3, 11, totalTime(500, 11, rate) / 11)).toBeCloseTo(rate, 9);
  });

  it('gives the time of one unit', () => {
    expect(unitTime(1000, 1, 80)).toBe(1000);
    expect(unitTime(1000, 2, 80)).toBeCloseTo(600, 9);
    const all = Array.from({ length: 12 }, (_, i) => unitTime(1000, i + 1, 80)).reduce((a, b) => a + b, 0);
    expect(all).toBeCloseTo(totalTime(1000, 12, 80), 6);
  });

  it('stops learning at the plateau', () => {
    const plan = { first: 1000, rate: 80, made: 0, more: 2, end: 2 };
    expect(untilPlateau(plan)).toBeCloseTo(1600, 9);
    expect(untilPlateau({ ...plan, more: 5 })).toBeCloseTo(1600 + 3 * 600, 9);
    expect(untilPlateau({ ...plan, made: 3, more: 4 })).toBeCloseTo(4 * 600, 9);
    expect(untilPlateau({ ...plan, made: 1, more: 3 })).toBeCloseTo(3 * 600, 9);
  });

  it('starts again further up after a break, and lets teams learn apart', () => {
    expect(afterBreak(1000, 2, 2, 80)).toBeCloseTo(960, 9);
    expect(afterBreak(1000, 0, 4, 80)).toBeCloseTo(2560, 9);
    expect(apart(1000, 80, [{ made: 2, more: 2 }, { made: 0, more: 4 }])).toBeCloseTo(3520, 9);
    expect(apart(1000, 80, [{ made: 0, more: 8 }, { made: 4, more: 0 }])).toBeCloseTo(4096, 9);
  });

  it('turns down records that cannot be', () => {
    expect(() => rateBetween(4, 100, 4, 90)).toThrow(RangeError);
    expect(() => rateBetween(1, 0, 4, 90)).toThrow(RangeError);
    expect(() => untilPlateau({ first: 10, rate: 80, made: 1, more: 0, end: 2 })).toThrow(RangeError);
  });
});
