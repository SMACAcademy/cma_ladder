import { describe, expect, it } from 'vitest';
import { depreciationOf, idlePlantPart, onOneFooting, uniformPrice } from '@/engine/strategic/commonFooting';

describe('costs of a trade on one footing', () => {
  it('adds what is missing, takes out what is kept apart, and changes the depreciation', () => {
    expect(onOneFooting({ units: 1000, reported: 100_000, missing: 12_000, kept: 5000, depreciation: { booked: 8100, common: 10_000 } })).toEqual({ total: 108_900, unit: 108.9 });
    expect(onOneFooting({ units: 10, reported: 500 })).toEqual({ total: 500, unit: 50 });
    expect(() => onOneFooting({ units: 0, reported: 1 })).toThrow(RangeError);
  });
  it('depreciation by both methods', () => {
    expect(depreciationOf(100_000, 10, 1)).toEqual({ straight: 10_000, falling: 10_000 });
    expect(depreciationOf(100_000, 10, 3)).toEqual({ straight: 10_000, falling: 8100 });
    expect(() => depreciationOf(1, 10, 0)).toThrow(RangeError);
    expect(() => depreciationOf(1, 100, 1)).toThrow(RangeError);
  });
  it('a uniform price is weighted by units', () => {
    // 10,000 at ₹ 50, 30,000 at ₹ 46: average 47. Capital 12,00,000 on 40,000 units: ₹ 30 a unit.
    const p = uniformPrice([{ units: 10_000, cost: 50, capital: 400_000 }, { units: 30_000, cost: 46, capital: 800_000 }], 20);
    expect(p).toEqual({ cost: 47, capital: 30, price: 53 });
    expect(() => uniformPrice([], 20)).toThrow(RangeError);
  });
  it('idle plant explains a part of a gap', () => {
    // ₹ 24 at 60% would be ₹ 16 at 90%.
    expect(idlePlantPart(24, 60, 90)).toBeCloseTo(8, 12);
    expect(() => idlePlantPart(24, 0, 90)).toThrow(RangeError);
  });
});
