import { describe, expect, it } from 'vitest';
import { absorptionBreakEven, yearsBothWays } from '@/engine/costing/twoSystems';

describe('marginal and absorption costing over several years', () => {
  const unit = { contribution: 200, rate: 90 };
  const years = [{ made: 10_000, sold: 8000, fixed: 900_000 }, { made: 9000, sold: 9000, fixed: 900_000 }, { made: 9000, sold: 11_000, fixed: 900_000 }];

  it('agrees with a hand working, and the totals meet when stock returns to nil', () => {
    const got = yearsBothWays(years, unit);
    expect(got.map((y) => y.marginal)).toEqual([700_000, 900_000, 1_300_000]);
    expect(got.map((y) => y.absorption)).toEqual([880_000, 900_000, 1_120_000]);
    expect(got.map((y) => [y.opening, y.closing, y.absorbed])).toEqual([[0, 2000, 0], [2000, 2000, -90_000], [2000, 0, -90_000]]);
  });

  it('differs each year by the change in stock at the overhead rate', () => {
    for (const y of yearsBothWays(years, unit, 700)) expect(y.absorption - y.marginal).toBe((y.closing - y.opening) * 90);
  });

  it('finds the sales at which absorption costing shows no profit', () => {
    const s = absorptionBreakEven(5000, unit, 900_000);
    expect(yearsBothWays([{ made: 5000, sold: s, fixed: 900_000 }], unit)[0]!.absorption).toBeCloseTo(0, 6);
  });
});
