import { describe, expect, it } from 'vitest';
import { contractsFor, conversionFactor, costOfDelivery, forwardSimple, invoicePrice, longSimple, priceOfRate, profitFromWrongRate, rateBehind, settlementSum, tickWorth } from '@/engine/markets/rateContracts';

describe('forward rate agreements', () => {
  it('forward rate: both ways to the long date bring the same', () => {
    const f = forwardSimple(6, 0.25, 7, 0.75);
    expect((1 + 0.06 * 0.25) * (1 + (f / 100) * 0.5)).toBeCloseTo(1 + 0.07 * 0.75, 12);
    expect(longSimple(6, 0.25, f, 0.5)).toBeCloseTo(7, 12);
    // Level rates give a forward rate just below them, as interest is earned on interest.
    expect(forwardSimple(8, 0.5, 8, 1)).toBeCloseTo((1.08 / 1.04 - 1) * 200, 12);
  });

  it('settlement: discounted at the reference rate, and turned round when the rate falls', () => {
    const s = settlementSum(1e7, 8, 7, 0.5);
    expect(s * 1.04).toBeCloseTo(50_000, 8);
    expect(settlementSum(1e7, 6, 7, 0.5) * 1.03).toBeCloseTo(-50_000, 8);
    expect(rateBehind(1e7, s, 7, 0.5)).toBeCloseTo(8, 9);
    // Placed at the reference rate, the sum lifts or lowers the interest to the agreed rate.
    expect(1e7 * 0.08 * 0.5 - s * 1.04).toBeCloseTo(1e7 * 0.07 * 0.5, 6);
  });

  it('a wrong rate gives a profit, the fair one gives none', () => {
    const f = forwardSimple(6, 0.25, 7, 0.75);
    expect(profitFromWrongRate(1e7, 6, 0.25, 7, 0.75, f)).toBeCloseTo(0, 6);
    expect(profitFromWrongRate(1e7, 6, 0.25, 7, 0.75, 7)).toBeCloseTo(1e7 * (1.0525 - 1.015 * 1.035), 6);
  });
});

describe('futures on rates and bonds', () => {
  it('price, tick and number of contracts', () => {
    expect(priceOfRate(7.15)).toBeCloseTo(92.85, 12);
    expect(tickWorth(1_00_00_000, 3)).toBeCloseTo(250, 12);
    const k = contractsFor(20e7, 6, 1e7, 3);
    expect(k).toBe(40);
    // A rise of a full point: the interest on the loan and the gain on the contracts agree.
    expect(k * 100 * tickWorth(1e7, 3)).toBeCloseTo(20e7 * 0.01 * 0.5, 6);
  });

  it('bond futures: invoice, cost of delivery, conversion factor', () => {
    expect(invoicePrice(101, 0.98, 1.2)).toBeCloseTo(100.18, 12);
    expect(costOfDelivery(99.5, 101, 0.98)).toBeCloseTo(0.52, 12);
    expect(conversionFactor(7, 7, 20)).toBeCloseTo(1, 12);
    expect(conversionFactor(8, 7, 2)).toBeCloseTo(0.04 / 1.035 + 1.04 / 1.035 ** 2, 12);
    expect(conversionFactor(6, 7, 20)).toBeLessThan(1);
  });
});
