import { describe, expect, it } from 'vitest';
import { priceToKeep, profitAt, realChange, slopeBetween, slopeOf, type Trade } from '@/engine/markets/operatingExposure';

const T: Trade = { units: 10_000, priceAbroad: 50, priceHome: 0, costAbroad: 10, costHome: 2_400, fixed: 6_000_000 };

describe('operating exposure', () => {
  it('real change: nil if the rate only makes up for prices', () => {
    expect(realChange(100, 110, 10, 0)).toBeCloseTo(0, 9);
    expect(realChange(90, 99, 0, 0)).toBeCloseTo(10, 9);
    expect(realChange(90, 90, 5, 0)).toBeCloseTo(-4.7619, 4);
  });

  it('profit moves by the net receipts for each rupee', () => {
    expect([profitAt(T, 90), profitAt(T, 99)]).toEqual([6_000_000, 9_600_000]);
    expect(slopeOf(T)).toBe(400_000);
    expect(slopeBetween(profitAt(T, 90), profitAt(T, 99), 90, 99)).toBeCloseTo(400_000, 6);
  });

  it('price that keeps the rupee receipt', () => {
    expect(priceToKeep(40, 110, 100) * 100).toBeCloseTo(4400, 9);
  });
});
