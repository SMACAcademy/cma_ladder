import { describe, expect, it } from 'vitest';
import { closingPositions, dayResult, getsFor, openDayAfter, paysFor, premiumOfQuoted, premiumPct, roundTripPct, spreadPct, squaring, turned, withMargin } from '@/engine/markets/quotations';

const Q = { bid: 80, ask: 82 };

describe('two-way quotations', () => {
  it('turns a quotation round and back, with the bid below the ask', () => {
    const t = turned(Q, 100);
    expect([t.bid, t.ask].map((x) => Math.round(x * 1e4) / 1e4)).toEqual([1.2195, 1.25]);
    const back = turned(t, 100);
    expect(back.bid).toBeCloseTo(80, 10);
    expect(back.ask).toBeCloseTo(82, 10);
  });
  it('a round trip costs the spread', () => {
    expect(spreadPct(Q)).toBeCloseTo(2.439, 3);
    expect((1 - getsFor(1000 / paysFor(1, Q), Q) / 1000) * 100).toBeCloseTo(roundTripPct(Q), 10);
    expect(withMargin(Q, 1).bid).toBeCloseTo(79.2, 9);
    expect(withMargin(Q, 1).ask).toBeCloseTo(82.82, 9);
  });
  it('premium of one side is the discount of the other', () => {
    expect(premiumPct(80, 82, 6)).toBeCloseTo(5, 10);
    expect(premiumOfQuoted(80, 82, 6)).toBeCloseTo((80 / 82 - 1) * 200, 10);
  });
  it('counts common working days', () => {
    const d = (s: string) => Date.parse(`${s}T00:00:00Z`);
    expect(openDayAfter(d('2026-12-18'), 2)).toBe(d('2026-12-22'));
    expect(openDayAfter(d('2026-12-23'), 2, [d('2026-12-25')])).toBe(d('2026-12-28'));
    expect(openDayAfter(d('2026-12-23'), 0)).toBe(d('2026-12-23'));
  });
  it('steers both positions to their targets', () => {
    const end = closingPositions({ position: 10, cash: 40 }, [{ amount: 30, position: 1, cash: 0 }, { amount: 25, position: -1, cash: -1 }, { amount: 5, position: 0, cash: 1 }]);
    expect(end).toEqual({ position: 15, cash: 20 });
    const s = squaring(end, { position: 0, cash: 50 });
    expect(end.cash + s.today).toBe(50);
    expect(end.position + s.today + s.forward).toBe(0);
  });
  it('values a day at the closing rate', () => {
    expect(dayResult(100, 80, 60, 81, 79)).toBe(60 * 1 - 40 * 1);
    expect(dayResult(60, 80, 100, 81, 79)).toBe(60 * 1 + 40 * 2);
  });
});
