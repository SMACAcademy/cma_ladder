import { describe, expect, it } from 'vitest';
import { chanceBelow, deviationOf, expectedOf, joinParts, spreadIndependent, spreadLinked, spreadOfPair, todaysSpreads } from '@/engine/investment/npvSpread';

describe('spread of an NPV', () => {
  const [s, f] = [[300, 400, 500], [1, 1, 0.8]];
  it('brings each year to today and joins the years', () => {
    expect(todaysSpreads(s, f)).toEqual([300, 400, 400]);
    expect(spreadLinked(s, f)).toBe(1100);
    expect(spreadIndependent(s, f)).toBeCloseTo(Math.sqrt(90000 + 160000 + 160000), 9);
    expect(() => todaysSpreads([1], [1, 1])).toThrow(RangeError);
  });
  it('a given correlation runs from the root of squares to the plain sum', () => {
    expect(spreadOfPair(3, 4, 0)).toBe(5);
    expect(spreadOfPair(3, 4, 1)).toBe(7);
    expect(spreadOfPair(3, 4, -1)).toBeCloseTo(1, 12);
    expect(joinParts(3, 4)).toBe(5);
  });
  it('reads chances from the normal curve', () => {
    expect(chanceBelow(100, 50, 100)).toBe(0.5);
    expect(chanceBelow(100, 50, 0)).toBeCloseTo(0.02275, 5);
    expect(chanceBelow(100, 50, 150)).toBeCloseTo(0.84134, 5);
  });
  it('mean and deviation over paths; independent paths agree with the formula', () => {
    // Year 1: 100 ± 30, year 2: 200 ± 40, all with chance one half, factors 0.9 and 0.8.
    const ends = [-1, 1].flatMap((a) => [-1, 1].map((b) => ({ p: 0.25, x: (100 + 30 * a) * 0.9 + (200 + 40 * b) * 0.8 })));
    expect(expectedOf(ends)).toBeCloseTo(250, 9);
    expect(deviationOf(ends)).toBeCloseTo(spreadIndependent([30, 40], [0.9, 0.8]), 9);
  });
});
