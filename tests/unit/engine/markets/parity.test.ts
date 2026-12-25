import { describe, expect, it } from 'vitest';
import { basketRate, changePct, foreignInflation, homeInflation, openReturn, pacePath, paceRate, realIndex, sameRealAbroad } from '@/engine/markets/parity';
import { fairForward } from '@/engine/markets/forwardRates';

const r = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

describe('parity relationships', () => {
  it('a basket gives a rate', () => {
    expect(basketRate(3600, 50)).toBe(72);
    expect(r(changePct(72, 90))).toBe(25);
    expect(r(changePct(90, 72))).toBe(-20);
  });

  it('rates that keep pace with prices, for one year and for more', () => {
    expect(r(paceRate(90, 7, 3))).toBe(93.4951);
    expect(r(paceRate(78, 6, 3))).toBe(80.2718);
    expect(r(paceRate(78, 6, 3, 2), 2)).toBe(82.61);
    expect(r(paceRate(90, 3, 3, 7))).toBe(90);
    const path = pacePath(90, [7, 6, 5], [3, 2, 2]);
    expect(path.map((x) => r(x))).toEqual([93.4951, 97.1616, 100.0193]);
    expect(pacePath(90, [7, 7], [3, 3])[1]).toBeCloseTo(paceRate(90, 7, 3, 2), 10);
  });

  it('missing inflation is found by going back', () => {
    const later = paceRate(90, 7, 3);
    expect(homeInflation(90, later, 3)).toBeCloseTo(7, 10);
    expect(foreignInflation(90, later, 7)).toBeCloseTo(3, 10);
  });

  it('with equal real rates, prices and interest lead to the same later rate', () => {
    const abroad = sameRealAbroad(9.14, 7, 3);
    expect(r(abroad, 6)).toBe(5.06);
    expect(paceRate(90, 9.14, abroad)).toBeCloseTo(paceRate(90, 7, 3), 10);
    expect(fairForward(90, 9.14, abroad, 1)).toBeCloseTo(paceRate(90, 7, 3), 10);
  });

  it('an open deposit brings the home rate exactly if the rate moves as expected', () => {
    expect(openReturn(5, 90, paceRate(90, 9, 5))).toBeCloseTo(9, 10);
    expect(r(openReturn(5, 90, 90), 6)).toBe(5);
    expect(r(openReturn(4, 100, 95), 6)).toBe(-1.2);
  });

  it('the real rate stays at 100 if the rate keeps pace with prices', () => {
    expect(realIndex(90, paceRate(90, 7, 3), 7, 3)).toBeCloseTo(100, 10);
    expect(realIndex(90, 90, 7, 3)).toBeLessThan(100);
    expect(r(realIndex(80, 88, 10, 5), 6)).toBe(105);
  });
});
