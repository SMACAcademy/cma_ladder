import { describe, expect, it } from 'vitest';
import { cardsNeeded, daysThrough, flowTime, lotTime, smallestLot, taktSeconds } from '@/engine/operations/lean';

/** Walks a lot through the steps unit by unit. */
function walk(units: number, steps: number, minutes: number, transfer: number): number {
  let ready = Array<number>(units).fill(0);
  for (let s = 0; s < steps; s++) {
    let free = 0;
    const done = ready.map((r) => (free = Math.max(free, r) + minutes));
    // A unit moves on when its transfer lot is complete.
    ready = done.map((_, i) => done[Math.min(units - 1, (Math.floor(i / transfer) + 1) * transfer - 1)]!);
  }
  return Math.max(...ready);
}

describe('lean figures', () => {
  it('takt time spreads the minutes over the demand', () => {
    expect(taktSeconds(450, 500)).toBe(54);
    expect(taktSeconds(900, 1000)).toBe(54);
  });

  it('cards are rounded up to full boxes, but not beyond a whole number', () => {
    expect(cardsNeeded(120, 2, 25, 50)).toBe(6);
    expect(cardsNeeded(121, 2, 25, 50)).toBe(7);
    expect(cardsNeeded(100, 1, 10, 11)).toBe(10);
  });

  it('time of a lot agrees with a walk through the steps', () => {
    for (const [u, s, m] of [[10, 4, 2], [25, 3, 1], [1, 5, 3], [40, 6, 0.5]] as const) {
      expect(lotTime(u, s, m)).toBeCloseTo(walk(u, s, m, u), 9);
      expect(flowTime(u, s, m)).toBeCloseTo(walk(u, s, m, 1), 9);
    }
  });

  it('days in the works, and the smallest lot', () => {
    expect(daysThrough(1800, 300)).toBe(6);
    // 40 free hours, 2 hours each: 20 set-ups, 4 for each of 5 kinds, so 6,000 ÷ 4.
    expect(smallestLot(6000, 5, 40, 2)).toBe(1500);
    expect(smallestLot(6000, 5, 40, 0.5)).toBe(375);
  });
});
