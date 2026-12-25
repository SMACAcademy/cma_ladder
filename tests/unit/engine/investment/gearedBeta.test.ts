import { describe, expect, it } from 'vitest';
import { afterBuyBack, assetBeta, betaOfTheRest, blendedBeta, equityBeta, gearingBehind } from '@/engine/investment/gearedBeta';

describe('beta with and without debt', () => {
  it('without tax: the asset beta is the average weighted by value', () => {
    expect(assetBeta(1.5, { debt: 40, equity: 60 })).toBeCloseTo(0.9, 9);
    expect(assetBeta(1.4, { debt: 40, equity: 60, debtBeta: 0.2 })).toBeCloseTo(0.92, 9);
  });
  it('with tax: debt counts with 1 − tax rate', () => {
    expect(assetBeta(1.35, { debt: 40, equity: 60, tax: 0.25 })).toBeCloseTo(0.9, 9);
    expect(equityBeta(0.9, { debt: 1, equity: 3, tax: 0.25 })).toBeCloseTo(1.125, 9);
  });
  it('gearing up undoes gearing down, also with risky debt', () => {
    for (const tax of [0, 0.25, 0.3]) for (const debtBeta of [0, 0.15, 0.3]) for (const debt of [10, 45, 120]) {
      const mix = { debt, equity: 80, tax, debtBeta };
      expect(assetBeta(equityBeta(0.85, mix), mix)).toBeCloseTo(0.85, 8);
    }
  });
  it('finds the gearing behind two betas', () => {
    expect(gearingBehind(0.9, 1.35, 0.25)).toBeCloseTo(2 / 3, 9);
    expect(gearingBehind(0.8, 0.8)).toBe(0);
  });
  it('blends divisions and cash, and finds the part that is left', () => {
    expect(blendedBeta([{ value: 60, beta: 0.8 }, { value: 40, beta: 1.3 }])).toBeCloseTo(1, 9);
    expect(blendedBeta([{ value: 80, beta: 1.25 }, { value: 20, beta: 0 }])).toBeCloseTo(1, 9);
    expect(betaOfTheRest({ value: 100, beta: 1 }, [{ value: 60, beta: 0.8 }])).toBeCloseTo(1.3, 9);
    expect(() => betaOfTheRest({ value: 50, beta: 1 }, [{ value: 50, beta: 1 }])).toThrow();
  });
  it('buy-back: the value grows by the tax saved, and all market risk stays with the shares', () => {
    const now = afterBuyBack(120, 0.9, 40, 0.25);
    expect(now).toEqual({ value: 130, equity: 90, beta: 1.2 });
    // Risk of the business in rupees = risk carried by the shares, as the tax saving is as safe as the debt.
    expect(now.equity * now.beta).toBeCloseTo(120 * 0.9, 9);
    expect(afterBuyBack(100, 0.8, 20).beta).toBeCloseTo(1, 9);
    expect(() => equityBeta(1, { debt: 10, equity: 0 })).toThrow();
  });
});
