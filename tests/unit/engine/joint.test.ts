import { describe, expect, it } from 'vitest';
import { apportion, constantMargin, furtherGain, netRealisable, reverseCost } from '@/engine/costing/joint';

describe('joint cost', () => {
  it('is shared in the ratio of the base and is used up in full', () => {
    // 90,000 over 300 : 200 : 100.
    expect(apportion(90_000, [300, 200, 100])).toEqual([45_000, 30_000, 15_000]);
    expect(apportion(70_000, [0, 3, 4])).toEqual([0, 30_000, 40_000]);
    expect(() => apportion(100, [0, 0])).toThrow(RangeError);
    expect(() => apportion(100, [1, -1])).toThrow(RangeError);
  });

  it('net realisable value takes off every cost after split-off', () => {
    expect(netRealisable({ sales: 80_000, after: 14_000 })).toBe(66_000);
  });

  it('constant gross margin leaves the same rate on each product', () => {
    // Sales 2,00,000; costs 1,20,000 + 30,000; margin 50,000 = 25%.
    const products = [{ sales: 120_000, after: 10_000 }, { sales: 80_000, after: 20_000 }];
    const { rate, shares } = constantMargin(120_000, products);
    expect(rate).toBe(0.25);
    expect(shares).toEqual([80_000, 40_000]);
    products.forEach((p, i) => expect((p.sales - p.after - shares[i]!) / p.sales).toBeCloseTo(rate, 12));
  });

  it('reverse cost works back from the sales value', () => {
    // 20,000 − 4,000 − 1,000 − 6,000.
    expect(reverseCost(20_000, 4000, 1000, 6000)).toBe(9000);
  });

  it('further processing is judged on extra sales against extra cost', () => {
    expect(furtherGain(50_000, { sales: 72_000, after: 18_000 })).toBe(4000);
    expect(furtherGain(50_000, { sales: 60_000, after: 18_000 })).toBe(-8000);
  });
});
