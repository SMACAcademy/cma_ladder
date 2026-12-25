import { describe, expect, it } from 'vitest';
import { between, borrowAbroad, borrowHome, fairForward, fairForwardYears, forwardBand, impliedForeign, impliedHome, optionPeriodRate, outright, type CarryMarket } from '@/engine/markets/forwardRates';

const SPOT = { bid: 90, ask: 90.2 };

describe('forward rates', () => {
  it('adds rising points and takes off falling ones; the forward spread is wider either way', () => {
    const [up, down] = [outright(SPOT, { bid: 4000, ask: 4500 }), outright(SPOT, { bid: 4500, ask: 4000 })];
    expect([up.bid, up.ask, down.bid, down.ask].map((x) => Math.round(x * 1e4) / 1e4)).toEqual([90.4, 90.65, 89.55, 89.8]);
    for (const q of [up, down]) expect(q.ask - q.bid).toBeGreaterThan(SPOT.ask - SPOT.bid);
    expect(between(1000, 2200, 10, 30)).toBeCloseTo(1400, 10);
  });
  it('at the fair rate, lending at home and abroad ends alike', () => {
    const f = fairForward(90, 8, 4, 0.5);
    expect((1 / 90) * 1.02 * f).toBeCloseTo(1.04, 12);
    expect(impliedHome(90, f, 4, 0.5)).toBeCloseTo(8, 10);
    expect(impliedForeign(90, f, 8, 0.5)).toBeCloseTo(4, 10);
    expect(fairForwardYears(90, 8, 4, 3)).toBeCloseTo(fairForward(fairForward(fairForward(90, 8, 4, 1), 8, 4, 1), 8, 4, 1), 10);
  });
  it('gains appear exactly outside the band, and never both ways', () => {
    const m = { spot: SPOT, home: { loan: 9, deposit: 8 }, foreign: { loan: 5, deposit: 4 }, t: 0.25 };
    const { low, high } = forwardBand(m);
    expect(low).toBeLessThan(high);
    for (const mid of [low - 0.4, low - 0.02, (low + high) / 2, high + 0.02, high + 0.4]) {
      const q: CarryMarket = { ...m, forward: { bid: mid, ask: mid } };
      expect(borrowHome(1e6, q) > 0).toBe(mid > high);
      expect(borrowAbroad(1e6, q) > 0).toBe(mid < low);
    }
  });
  it('a period on option gets the worse end', () => {
    const [a, b] = [{ bid: 90.2, ask: 90.5 }, { bid: 90.6, ask: 91 }];
    expect([optionPeriodRate(a, b, true), optionPeriodRate(a, b, false)]).toEqual([90.2, 91]);
    expect([optionPeriodRate(b, a, true), optionPeriodRate(b, a, false)]).toEqual([90.2, 91]);
  });
});
