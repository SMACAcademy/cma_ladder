import { describe, expect, it } from 'vitest';
import { annuity, capPayment, cappedCost, floorPayment, inBand, premiumRate } from '@/engine/markets/capsFloors';

describe('caps, floors and collars', () => {
  it('pays for one side only', () => {
    expect(capPayment(20e7, 9, 8, 0.5)).toBeCloseTo(10e5, 6);
    expect(capPayment(20e7, 7.9, 8, 0.5)).toBe(0);
    expect(floorPayment(20e7, 5, 6, 0.25)).toBeCloseTo(5e5, 6);
    expect(floorPayment(20e7, 6, 6, 0.25)).toBe(0);
  });

  it('cap less floor at one rate is the net payment of a swap', () => {
    for (const ref of [5, 6.5, 7, 7.5, 9]) {
      expect(capPayment(1e7, ref, 7, 0.5) - floorPayment(1e7, ref, 7, 0.5)).toBeCloseTo((1e7 * (ref - 7) * 0.5) / 100, 6);
    }
  });

  it('spreads a premium', () => {
    expect(annuity(4, 2)).toBeCloseTo(1 / 1.04 + 1 / 1.0816, 12);
    // ₹ 18,860.95 today repays with two payments of ₹ 10,000 at 4%: 2% of ₹ 10,00,000 a year.
    expect(premiumRate(10_000 * annuity(4, 2), 10e5, annuity(4, 2), 2)).toBeCloseTo(2, 12);
  });

  it('keeps rates in their bounds', () => {
    expect(cappedCost(9, 1, 8, 0.3)).toBeCloseTo(9.3, 12);
    expect(cappedCost(7, 1, 8, 0.3)).toBeCloseTo(8.3, 12);
    expect([5, 6.5, 9].map((r) => inBand(r, 6, 8))).toEqual([6, 6.5, 8]);
  });
});
