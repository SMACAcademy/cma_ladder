import { describe, expect, it } from 'vitest';
import { averageMoneyReturn, downside, informationRatio, jensen, mSquared, ownRisk, sharpe, sortino, split, spread, treynor, yearsOfProof } from '@/engine/investment/performance';

describe('measures of performance', () => {
  it('ratios of a fund with 15%, risk 20%, beta 0.9, against 6% and a market of 13% at 16%', () => {
    expect(sharpe(15, 6, 20)).toBeCloseTo(0.45, 12);
    expect(treynor(15, 6, 0.9)).toBeCloseTo(10, 12);
    expect(jensen(15, 6, 0.9, 13)).toBeCloseTo(2.7, 12);
    expect(mSquared(15, 6, 20, 16)).toBeCloseTo(13.2, 12);
    expect(ownRisk(20, 0.9, 16)).toBeCloseTo(Math.sqrt(400 - 207.36), 12);
  });
  it('the market itself has no lead by any measure', () => {
    expect(jensen(13, 6, 1, 13)).toBe(0);
    expect(mSquared(13, 6, 16, 16)).toBeCloseTo(13, 12);
    expect(split({ r: 13, free: 6, beta: 1, sd: 16, market: 13, sdMarket: 16 })).toEqual({ market: 7, spread: 0, net: 0 });
  });
  it('three parts add up to the extra return, and two of them to alpha', () => {
    const s = split({ r: 15, free: 6, beta: 0.9, sd: 20, market: 13, sdMarket: 16 });
    expect(s.market).toBeCloseTo(6.3, 12);
    expect(s.spread).toBeCloseTo(2.45, 12);
    expect(s.net).toBeCloseTo(0.25, 12);
    expect(s.spread + s.net).toBeCloseTo(2.7, 12);
  });
  it('falls below a target, over all periods', () => {
    expect(downside([12, 4, -2, 18], 7)).toBeCloseTo(Math.sqrt((9 + 81) / 4), 12);
    expect(sortino([12, 4, -2, 18], 7)).toBeCloseTo(1 / Math.sqrt(22.5), 12);
    expect(downside([8, 9], 7)).toBe(0);
  });
  it('leads and their scatter', () => {
    expect(spread([1, 3])).toBeCloseTo(Math.SQRT2, 12);
    expect(spread([1, 3], false)).toBe(1);
    expect(informationRatio([1, 3])).toBeCloseTo(Math.SQRT2, 12);
    expect(yearsOfProof(2, 4)).toBe(16);
  });
  it('gain on the average money at work', () => {
    // 100, then 60 after four months: 100 + 40 = 140 at work on average.
    expect(averageMoneyReturn(100, 60, 4, 174)).toBeCloseTo(10, 12);
    expect(averageMoneyReturn(100, 0, 6, 110)).toBeCloseTo(10, 12);
  });
});
