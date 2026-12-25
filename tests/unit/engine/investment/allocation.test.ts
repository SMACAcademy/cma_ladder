import { describe, expect, it } from 'vitest';
import { afterCosts, buyAndHold, constantMix, constantProportion, fallToFloor, grown, moveToLimit, othersReturn, partOfFirst, satelliteNeeds, sharesByCushion, tradeTo } from '@/engine/investment/allocation';

const last = (s: readonly { total: number }[]) => s[s.length - 1]!.total;

describe('three rules over a run of prices', () => {
  it('agrees with a hand working for 100 with 60 in shares', () => {
    expect([[-20, 25], [25, 20], [-20, -25]].map((m) => [last(buyAndHold(100, 60, m)), last(constantMix(100, 0.6, m)), last(constantProportion(100, 70, 2, m))]))
      .toEqual([[100, 101.2, 97], [130, 128.8, 133], [76, 74.8, 79]]);
    expect(constantProportion(100, 70, 2, [-20])[1]).toEqual({ total: 88, trade: -12, shares: 36, safe: 52 });
    expect(constantMix(100, 0.6, [-20])[1]).toEqual({ total: 88, trade: 4.8, shares: 52.8, safe: 35.2 });
  });

  it('a multiple of one with a floor is buy and hold', () => {
    for (const m of [[10, -30, 20], [-15, -15], [40, 5, -8]]) expect(last(constantProportion(100, 45, 1, m))).toBeCloseTo(last(buyAndHold(100, 55, m)), 9);
  });

  it('never lends or borrows, and the floor holds while each fall is below 1 ÷ multiple', () => {
    expect([sharesByCushion(100, 40, 3), sharesByCushion(60, 70, 3)]).toEqual([100, 0]);
    expect(Math.min(...constantProportion(100, 80, 4, [-24, -24, -24, -24, 10, -24]).map((s) => s.total))).toBeGreaterThan(80);
    expect(last(constantProportion(100, 80, 4, [-30]))).toBe(76);
    expect(fallToFloor(100, 80, 80)).toBe(25);
  });

  it('lets the safe part grow', () => {
    expect(last(buyAndHold(100, 60, [10, 10], 5))).toBeCloseTo(60 * 1.21 + 40 * 1.1025, 9);
  });
});

describe('drift, trades and costs', () => {
  it('finds weights, trades and the limit of a band', () => {
    const parts = grown([60, 40], [25, 5]);
    expect(parts).toEqual([75, 42]);
    expect(partOfFirst(parts)).toBeCloseTo(0.641, 3);
    expect(tradeTo(0.6, 75, 42)).toBeCloseTo(-4.8, 9);
    const x = moveToLimit(0.6, 0.65);
    expect(partOfFirst(grown([60, 40], [x, 0]))).toBeCloseTo(0.65, 9);
  });

  it('works out costs, the other active investors, and what satellites must earn', () => {
    expect(afterCosts(100, 10, 2, 2)).toBeCloseTo(116.64, 9);
    expect(othersReturn(12, 0.4, 13.5)).toBe(11);
    expect(satelliteNeeds(0.2, 0.2, 1.5)).toBeCloseTo(2.3, 9);
    expect(0.8 * -0.2 + 0.2 * (satelliteNeeds(0.2, 0.2, 1.5, 0.3) - 1.5)).toBeCloseTo(0.3, 9);
  });
});
