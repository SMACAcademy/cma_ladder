import { describe, expect, it } from 'vitest';
import { yearOnYear } from '@/engine/strategic/yearOnYear';

const years = {
  sales: { last: 5_000_000, now: 6_600_000, change: 10 },
  variable: [{ last: 2_000_000, now: 2_520_000, change: 5 }, { last: 1_000_000, now: 1_150_000, change: 0 }],
  fixed: [{ last: 900_000, now: 1_080_000, change: 8 }],
};

describe('one year led back to the last', () => {
  it('works each line by hand', () => {
    const y = yearOnYear(years);
    expect(y.volume).toBeCloseTo(1.2, 12);
    expect(y.sales.price).toBeCloseTo(600_000, 6);
    expect(y.sales.volume).toBeCloseTo(1_000_000, 6);
    expect(y.variable[0]!.volume).toBeCloseTo(-400_000, 6);
    expect(y.variable[0]!.price).toBeCloseTo(-120_000, 6);
    expect(y.variable[0]!.usage).toBeCloseTo(0, 6);
    expect(y.variable[1]!.usage).toBeCloseTo(50_000, 6);
    expect(y.fixed[0]!.price).toBeCloseTo(-80_000, 6);
    expect(y.fixed[0]!.spending).toBeCloseTo(-100_000, 6);
    expect(y.volumeEffect).toBeCloseTo(0.2 * 2_000_000, 6);
  });
  it('all lines together lead from the old profit to the new one', () => {
    for (const change of [-10, 0, 25]) {
      const y = yearOnYear({ ...years, sales: { ...years.sales, change } });
      const lines = [y.sales.price, y.sales.volume, ...y.variable.flatMap((l) => [l.volume, l.price, l.usage]), ...y.fixed.flatMap((l) => [l.price, l.spending])];
      expect(y.profitLast + lines.reduce((a, b) => a + b, 0)).toBeCloseTo(y.profitNow, 6);
      expect([y.profitLast, y.profitNow]).toEqual([1_100_000, 1_850_000]);
    }
  });
  it('refuses a year without sales and an impossible price level', () => {
    expect(() => yearOnYear({ ...years, sales: { last: 0, now: 1, change: 0 } })).toThrow(RangeError);
    expect(() => yearOnYear({ ...years, fixed: [{ last: 1, now: 1, change: -100 }] })).toThrow(RangeError);
  });
});
