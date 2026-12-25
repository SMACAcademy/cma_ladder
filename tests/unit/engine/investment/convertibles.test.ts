import { describe, expect, it } from 'vitest';
import { conversionRatio, convertibleFloor, paybackYears, premiumOver, priceAfterWarrants, warrantFloor } from '@/engine/investment/convertibles';

describe('convertible bonds', () => {
  it('ratio, floor and premiums', () => {
    expect(conversionRatio(1000, 125)).toBe(8);
    expect(convertibleFloor(8, 110, 850)).toBe(880);
    expect(convertibleFloor(8, 90, 850)).toBe(850);
    expect(premiumOver(990, 880)).toBeCloseTo(12.5, 12);
  });
  it('payback: the extra income of the years covers the extra price', () => {
    const [bond, share] = [{ price: 1040, ratio: 8, coupon: 80 }, { price: 115, dividend: 4 }];
    const t = paybackYears(bond, share);
    expect(t).toBeCloseTo(2.5, 12);
    expect(t * (80 - 8 * 4)).toBeCloseTo(1040 - 8 * 115, 9);
  });
});

describe('warrants', () => {
  it('floor and the price after new shares', () => {
    expect(warrantFloor(130, 100, 2)).toBe(60);
    expect(warrantFloor(90, 100)).toBe(0);
    const p = priceAfterWarrants(1000, 150, 250, 100);
    expect(p).toBe(140);
    // Nobody gains or loses in all: what the old owners give up, the warrant holders get.
    expect(1000 * (150 - p)).toBeCloseTo(250 * (p - 100), 9);
  });
});
