import { describe, expect, it } from 'vitest';
import { arbitrage, callPrice, fairPrice, growContinuous, growSimple, marginAccount, oldContract, result } from '@/engine/markets/futures';

describe('forwards and futures', () => {
  it('prices by the cost of carry', () => {
    expect(fairPrice(400, growSimple(9, 4))).toBeCloseTo(412, 9);
    expect(fairPrice(400, growContinuous(12, 3))).toBeCloseTo(400 * Math.exp(0.03), 9);
    // Buying today with a loan and keeping the income costs the same as the forward.
    const [spot, income] = [500, 8];
    const g = growContinuous(10, 6);
    const paidAtOnce = income * Math.exp(-0.1 / 4);
    expect(fairPrice(spot, g, paidAtOnce)).toBeCloseTo(spot * g - income * Math.exp(0.1 / 4), 9);
  });
  it('finds the direction and gain of an arbitrage', () => {
    expect(arbitrage(420, 412)).toEqual({ way: 'cash and carry', gain: 8 });
    expect(arbitrage(405, 412, 2)).toEqual({ way: 'reverse', gain: 5 });
    expect(arbitrage(413, 412, 2)).toBeNull();
  });
  it('values an old contract', () => {
    expect(oldContract(430, 400, 1.05)).toBeCloseTo(28.571, 3);
  });
  it('keeps a margin account', () => {
    const days = marginAccount('long', 100, [96, 90, 95], 50, 1000, 700);
    expect(days.map((d) => [d.change, d.before, d.call, d.after])).toEqual([[-200, 800, 0, 800], [-300, 500, 500, 1000], [250, 1250, 0, 1250]]);
    // All changes add up to the result of the whole time.
    expect(days.reduce((a, d) => a + d.change, 0)).toBe(result('long', 100, 95, 50));
    expect(marginAccount('short', 100, [96], 50, 1000, 700)[0]!.after).toBe(1200);
    expect(callPrice('long', 100, 50, 1000, 700)).toBe(94);
    expect(callPrice('short', 100, 50, 1000, 700)).toBe(106);
  });
});
