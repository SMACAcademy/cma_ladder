import { describe, expect, it } from 'vitest';
import { costVariances, revisedStandard } from '@/engine/costing/variances';

describe('material and labour variances', () => {
  // Output 180 kg from a mix of 60% at 10 and 40% at 20, with a normal loss of 10%: 200 kg of input, 120 and 80.
  const mix = [
    { standard: 120, standardPrice: 10, actual: 110, actualPrice: 11 },
    { standard: 80, standardPrice: 20, actual: 100, actualPrice: 19 },
  ];

  it('works a mix of two materials', () => {
    // 210 kg used, so 126 and 84 in the standard mix. At standard prices: standard 2,800, revised 2,940, used 3,100, paid 3,110.
    expect(revisedStandard(mix)).toEqual([126, 84]);
    expect(costVariances(mix)).toEqual({ cost: -310, price: -10, usage: -300, idle: 0, mix: -160, yield: -140 });
  });

  it('keeps idle time apart from efficiency', () => {
    // 50 hours paid at 42, 4 of them idle; 48 standard hours at 40.
    const v = costVariances([{ standard: 48, standardPrice: 40, actual: 50, actualPrice: 42, idle: 4 }]);
    expect(v).toEqual({ cost: 1920 - 2100, price: -100, usage: 80, idle: -160, mix: 0, yield: 80 });
  });

  it('parts add up to the whole', () => {
    for (let k = 1; k <= 50; k++) {
      const grades = [1, 2, 3].map((g) => ({ standard: 40 * g + k, standardPrice: 7 + g * k, actual: 45 * g + (k % 7), actualPrice: 8 + g * k, idle: (g * k) % 5 }));
      const v = costVariances(grades);
      expect(v.price + v.usage + v.idle).toBeCloseTo(v.cost, 6);
      expect(v.mix + v.yield).toBeCloseTo(v.usage, 6);
    }
  });

  it('refuses impossible figures', () => {
    expect(() => costVariances([{ standard: 1, standardPrice: 1, actual: 2, actualPrice: 1, idle: 3 }])).toThrow(RangeError);
    expect(() => costVariances([{ standard: 0, standardPrice: 1, actual: 2, actualPrice: 1 }])).toThrow(RangeError);
    expect(() => costVariances([{ standard: NaN, standardPrice: 1, actual: 2, actualPrice: 1 }])).toThrow(RangeError);
  });
});
