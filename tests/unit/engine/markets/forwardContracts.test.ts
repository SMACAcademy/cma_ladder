import { describe, expect, it } from 'vitest';
import { cancelled, closedAt, dealt, earlyDelivery, extended, outlay, overdue, periodRate, swapLoss } from '@/engine/markets/forwardContracts';

const spot = { bid: 90, ask: 90.2 };
const ahead = { bid: 91, ask: 91.3 };

describe('forward contracts', () => {
  it('sides', () => {
    expect([dealt(true, spot), dealt(false, spot), closedAt(true, spot), closedAt(false, spot)]).toEqual([90, 90.2, 90.2, 90]);
    expect(periodRate(true, [spot, ahead])).toBe(90);
    expect(periodRate(false, [spot, ahead])).toBe(91.3);
  });

  it('cancellation, worked by hand', () => {
    expect(cancelled(true, 92, spot)).toBeCloseTo(1.8, 9);
    expect(cancelled(false, 92, spot)).toBeCloseTo(-2, 9);
    expect(overdue({ sells: true, contract: 92, spot, swap: 0.05 })).toBeCloseTo(0.05, 9);
    expect(overdue({ sells: false, contract: 92, spot, swap: 0.05 })).toBeCloseTo(2.05, 9);
  });

  it('early delivery is a spot deal with a cancellation, apart from interest on the outlay', () => {
    for (const sells of [true, false]) {
      const x = earlyDelivery({ sells, contract: 92, spot, rest: ahead, ratePct: 12, months: 2 });
      const s = sells ? 1 : -1;
      expect(x.net - s * -x.interest).toBeCloseTo(dealt(sells, spot) + s * cancelled(sells, 92, ahead), 9);
    }
    expect(swapLoss(true, spot, ahead)).toBeCloseTo(1.3, 9);
    expect(swapLoss(false, spot, ahead)).toBeCloseTo(-0.8, 9);
    expect(outlay(true, 92, spot)).toBeCloseTo(2, 9);
    expect(outlay(false, 92, spot)).toBeCloseTo(-1.8, 9);
    expect(earlyDelivery({ sells: true, contract: 92, spot, rest: ahead, ratePct: 12, months: 2 }).net).toBeCloseTo(92 - 1.3 - 0.04, 9);
  });

  it('extension stays near the old rate', () => {
    expect(extended({ sells: true, contract: 92, spot, next: ahead })).toMatchObject({ rate: 91 });
    expect(extended({ sells: true, contract: 92, spot, next: ahead }).all).toBeCloseTo(92.8, 9);
    expect(extended({ sells: false, contract: 92, spot, next: ahead }).all).toBeCloseTo(93.3, 9);
  });
});
