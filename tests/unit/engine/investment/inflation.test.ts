import { describe, expect, it } from 'vitest';
import { pvFactors } from '@/engine/finance/investment';
import { afterTax, cashInMoney, inTodaysPrices, inflationBetween, moneyRate, priceLevels, risen, risingFlows, workingCapitalFlows, worthToday } from '@/engine/investment/inflation';

describe('inflation in projects', () => {
  it('money rate, and the inflation between two rates', () => {
    expect(moneyRate(8, 5)).toBeCloseTo(13.4, 9);
    expect(moneyRate(10, 6)).toBeCloseTo((1.1 * 1.06 - 1) * 100, 9);
    expect(inflationBetween(13.4, 8)).toBeCloseTo(5, 9);
  });
  it('rising amounts and price levels', () => {
    expect(risen(1000, 10, 2)).toBeCloseTo(1210, 9);
    expect(risingFlows(1000, 5, 3).map((x) => Math.round(x * 100) / 100)).toEqual([1050, 1102.5, 1157.63]);
    const levels = priceLevels([5, 10]);
    expect(levels[0]).toBeCloseTo(1.05, 9);
    expect(levels[1]).toBeCloseTo(1.155, 9);
    expect(inTodaysPrices([1050, 1155], [5, 10])[1]).toBeCloseTo(1000, 9);
  });
  it('both routes to a present value agree', () => {
    const real = [3000, 4000, 5000];
    const money = real.map((x, i) => risen(x, 5, i + 1));
    expect(worthToday(money, pvFactors(moneyRate(8, 5), 3))).toBeCloseTo(worthToday(real, pvFactors(8, 3)), 6);
  });
  it('only a change of working capital is a flow, and all of it comes back', () => {
    expect(workingCapitalFlows([100, 110, 121])).toEqual([-100, -10, -11, 121]);
    expect(workingCapitalFlows([80])).toEqual([-80, 80]);
  });
  it('lines with rises of their own, and tax with fixed depreciation', () => {
    const cash = cashInMoney([{ today: 1000, rise: 5 }, { today: -600, rise: 10 }], 2);
    expect(cash[0]).toBeCloseTo(1050 - 660, 9);
    expect(cash[1]).toBeCloseTo(1102.5 - 726, 9);
    expect(afterTax([390, 376.5], [200, 200], 30)[0]).toBeCloseTo(390 - 57, 9);
  });
});
