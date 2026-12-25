import { describe, expect, it } from 'vitest';
import { bought, breakEvens, europeanLimits, extremes, innerValue, netPremium, payOff, resultAt, share, timeValue, written } from '@/engine/markets/optionPayoff';

describe('options at expiry', () => {
  it('single options: pay-off, result, break-even and limits', () => {
    const call = [bought('call', 500, 20)];
    expect([450, 500, 510, 520, 560].map((s) => resultAt(call, s))).toEqual([-20, -20, -10, 0, 40]);
    expect(breakEvens(call)).toEqual([520]);
    expect(extremes(call)).toEqual({ most: Infinity, least: -20 });
    const put = [written('put', 500, 20)];
    expect([0, 450, 480, 520].map((s) => resultAt(put, s))).toEqual([-480, -30, 0, 20]);
    expect(extremes(put)).toEqual({ most: 20, least: -480 });
    expect(extremes([written('call', 500, 20)])).toEqual({ most: 20, least: -Infinity });
  });

  it('buyer and writer always add to nil', () => {
    for (const kind of ['call', 'put'] as const) for (let s = 300; s < 700; s += 7) expect(resultAt([bought(kind, 480, 33)], s) + resultAt([written(kind, 480, 33)], s)).toBeCloseTo(0, 12);
  });

  it('inner and time value', () => {
    expect([innerValue('call', 530, 500), innerValue('put', 530, 500), timeValue('call', 530, 500, 42), timeValue('put', 530, 500, 9)]).toEqual([30, 0, 12, 9]);
  });

  it('a share with a put has a floor, a share with a written call a lid', () => {
    expect(extremes([share(400), bought('put', 380, 12)])).toEqual({ most: Infinity, least: -32 });
    expect(extremes([share(400), written('call', 430, 15)])).toEqual({ most: 45, least: -385 });
    expect(breakEvens([share(400), written('call', 430, 15)])).toEqual([385]);
    expect(extremes([share(400, -1), bought('call', 430, 15)])).toEqual({ most: 385, least: -45 });
  });

  it('mixtures: straddle, spreads and butterfly', () => {
    const straddle = [bought('call', 500, 20), bought('put', 500, 16)];
    expect(breakEvens(straddle)).toEqual([464, 536]);
    expect(extremes(straddle).least).toBe(-36);
    const bull = [bought('call', 480, 34), written('call', 520, 14)];
    expect([netPremium(bull), extremes(bull).most, extremes(bull).least, breakEvens(bull)]).toEqual([20, 20, -20, [500]]);
    const fly = [bought('call', 480, 34), written('call', 500, 22, 2), bought('call', 520, 14)];
    expect([netPremium(fly), extremes(fly).most, breakEvens(fly)]).toEqual([4, 16, [484, 516]]);
    expect(payOff(fly, 900)).toBe(0);
  });

  it('limits: a call is worth at least the share less the price in money of today', () => {
    expect(europeanLimits('call', 500, 450, 0.98)).toEqual({ low: 59, high: 500 });
    expect(europeanLimits('put', 500, 450, 0.98)).toEqual({ low: 0, high: 441 });
    expect(europeanLimits('put', 400, 450, 0.98).low).toBeCloseTo(41, 10);
  });
});
