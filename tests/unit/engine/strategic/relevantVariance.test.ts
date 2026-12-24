import { describe, expect, it } from 'vitest';
import { costOfAScarceUnit, relevantUsage } from '@/engine/strategic/relevantVariance';

describe('relevant cost of a variance', () => {
  // A pan sells for 500 and has other variable costs of 140. It needs 2 kg at 60, and only 4,000 kg can be had.
  const pan = { standard: 3800, actual: 4000, standardPrice: 60, contribution: 240, perUnit: 2 };
  it('charges a wasted kilogram with its price and the contribution that it would have earned', () => {
    expect(costOfAScarceUnit(pan)).toBe((500 - 140) / 2);
    expect(relevantUsage(pan)).toEqual({ usual: -12_000, contribution: -24_000, relevant: -36_000 });
  });
  it('agrees with the profit that was lost', () => {
    const profit = (pans: number) => pans * (500 - 140) - 4000 * 60;
    expect(relevantUsage(pan).relevant).toBe(profit(1900) - profit(2000));
  });
  it('refuses figures that make no sense', () => {
    expect(() => costOfAScarceUnit({ ...pan, perUnit: 0 })).toThrow(RangeError);
    expect(() => costOfAScarceUnit({ ...pan, contribution: -1 })).toThrow(RangeError);
  });
});
