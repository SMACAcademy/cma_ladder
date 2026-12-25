import { describe, expect, it } from 'vitest';
import { modifiedInternalRate } from '@/engine/finance/investment';
import { crossovers, extraFlows, finalSum, grown, modifiedRate, npvAt, outlayToday, ratesOfReturn, signChanges, yearlyRate } from '@/engine/investment/rates';

describe('rates of return beyond the plain case', () => {
  it('counts changes of sign and skips empty years', () => {
    expect(signChanges([-100, 40, 0, 80])).toBe(1);
    expect(signChanges([-100, 230, -132])).toBe(2);
    expect(signChanges([-5, 8, -2, 6])).toBe(3);
    expect(signChanges([50, -20, -40])).toBe(1);
  });

  it('finds one rate, two rates and none', () => {
    // −100 + 230 v − 132 v² is nil at 10% and at 20%.
    const two = ratesOfReturn([-100, 230, -132]);
    expect(two).toHaveLength(2);
    expect(two[0]).toBeCloseTo(10, 6);
    expect(two[1]).toBeCloseTo(20, 6);
    expect(npvAt([-100, 230, -132], 15)).toBeGreaterThan(0);
    expect(npvAt([-100, 230, -132], 0)).toBeLessThan(0);
    expect(ratesOfReturn([-1000, 1210])[0]).toBeCloseTo(21, 6);
    // 100 − 200 v + 150 v² is never nil.
    expect(ratesOfReturn([100, -200, 150])).toEqual([]);
  });

  it('finds where two rivals meet', () => {
    // The step costs 100 and brings 115 a year later.
    expect(extraFlows([-100, 150], [-200, 265])).toEqual([-100, 115]);
    expect(crossovers([-100, 150], [-200, 265])[0]).toBeCloseTo(15, 6);
  });

  it('works the modified rate with one rate and with two', () => {
    const flows = [40, 50, 60];
    expect(modifiedRate([-100, ...flows], 9, 9)).toBeCloseTo(modifiedInternalRate(100, flows, 9), 9);
    // Outlays 100 now and 55 in a year at 10%: 150. Inflows 90 and 100 at 8%: 197.2.
    expect(outlayToday([-100, -55, 90, 100], 10)).toBeCloseTo(150, 9);
    expect(finalSum([-100, -55, 90, 100], 8)).toBeCloseTo(197.2, 9);
    expect(modifiedRate([-100, -55, 90, 100], 10, 8)).toBeCloseTo((Math.cbrt(197.2 / 150) - 1) * 100, 9);
  });

  it('grows a sum and finds the rate again', () => {
    expect(grown(1000, 10, 3)).toBeCloseTo(1331, 9);
    expect(yearlyRate(1000, 1331, 3)).toBeCloseTo(10, 9);
  });
});
