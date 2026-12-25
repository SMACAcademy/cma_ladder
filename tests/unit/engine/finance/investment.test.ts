import { describe, expect, it } from 'vitest';
import {
  accountingReturn, annuityFactor, averageInvestment, discountedPayback, equivalentAnnual, flowAfterTax, internalRate, interpolatedRate,
  modifiedInternalRate, modifiedNpv, netPresentValue, payback, paybackReciprocal, presentValue, profitabilityIndex, pvFactor, pvFactors,
  saleAfterTax, shareOutBudget, straightLine, terminalValue, wdvCharges, wholeSets,
} from '@/engine/finance/investment';

describe('factors', () => {
  it('match a printed table', () => {
    expect(pvFactors(10, 5, 3)).toEqual([0.909, 0.826, 0.751, 0.683, 0.621]);
    expect(pvFactors(12, 5, 3)).toEqual([0.893, 0.797, 0.712, 0.636, 0.567]);
    expect(pvFactors(15, 5, 3)).toEqual([0.87, 0.756, 0.658, 0.572, 0.497]);
    expect(pvFactors(20, 5, 3)).toEqual([0.833, 0.694, 0.579, 0.482, 0.402]);
    expect(annuityFactor(10, 5, 3)).toBe(3.791);
    expect(annuityFactor(0, 5)).toBe(5);
    expect(pvFactor(10, 0)).toBe(1);
  });
});

describe('NPV, index and IRR', () => {
  // 1,00,000 at 20%: 1,20,000 less 50,000 is 70,000; 84,000 less 48,000 is 36,000; 43,200 clears it.
  const flows = [50_000, 48_000, 43_200];
  it('work on flows built as a loan repaid at 20%', () => {
    expect(netPresentValue(20, 100_000, flows)).toBeCloseTo(0, 6);
    expect(internalRate(100_000, flows)).toBeCloseTo(20, 8);
    expect(netPresentValue(10, 100_000, flows, 3)).toBeCloseTo(45_450 + 39_648 + 32_443.2 - 100_000, 6);
    expect(profitabilityIndex(125_000, 100_000)).toBe(1.25);
    expect(internalRate(100_000, [40_000, 40_000])).toBeNull();
    expect(internalRate(100_000, [50_000, 50_000])).toBeCloseTo(0, 6);
  });
  it('interpolate on a straight line', () => {
    expect(interpolatedRate(10, 3000, 15, -2000)).toBe(13);
  });
  it('modified rate and value reinvest the flows', () => {
    // 11,000 at 10% for a year is 12,100, and 5,320 more: 17,420.
    expect(terminalValue([11_000, 5320], 10)).toBeCloseTo(17_420, 8);
    // 10,000 grows to 14,400 in two years at 20%.
    expect(modifiedInternalRate(10_000, [10_000, 3400], 10)).toBeCloseTo(20, 8);
    expect(modifiedNpv(10_000, [10_000, 3400], 10, 10, 3)).toBeCloseTo(14_400 * 0.826 - 10_000, 8);
    // Reinvesting at the cost of capital gives the ordinary NPV back.
    expect(modifiedNpv(100_000, flows, 12, 12)).toBeCloseTo(netPresentValue(12, 100_000, flows), 6);
  });
});

describe('payback', () => {
  it('plain, discounted and never', () => {
    expect(payback(100, [40, 40, 40])).toBe(2.5);
    expect(payback(100, [60, 40, 40])).toBe(2);
    expect(payback(100, [30, 30])).toBeNull();
    expect(discountedPayback(100_000, [50_000, 50_000, 50_000], 10, 3)).toBeCloseTo(2 + (100_000 - 45_450 - 41_300) / 37_550, 8);
    expect(paybackReciprocal(400_000, 100_000)).toBe(25);
  });
});

describe('accounting rate of return', () => {
  it('on the initial and the average investment', () => {
    expect(averageInvestment(100_000, 20_000, 10_000)).toBe(70_000);
    expect(accountingReturn([10_000, 14_000, 18_000], 100_000)).toBeCloseTo(14, 10);
  });
});

describe('after-tax flows', () => {
  it('depreciation saves tax and nothing else', () => {
    expect(straightLine(100_000, 10_000, 5)).toBe(18_000);
    expect(flowAfterTax(50_000, 20_000, 30)).toBe(41_000);
    expect(flowAfterTax(50_000, 20_000, 30)).toBe(50_000 * 0.7 + 20_000 * 0.3);
    const w = wdvCharges(100_000, 20, 3);
    [20_000, 16_000, 12_800].forEach((x, i) => expect(w[i]).toBeCloseTo(x, 8));
    expect(saleAfterTax(30_000, 20_000, 30)).toBe(27_000);
    expect(saleAfterTax(10_000, 20_000, 30)).toBe(13_000);
  });
});

describe('choosing', () => {
  const ps = [{ outlay: 50, npv: 20 }, { outlay: 40, npv: 14 }, { outlay: 30, npv: 13 }, { outlay: 20, npv: -2 }];
  it('spreads a present value over years', () => {
    expect(equivalentAnnual(37_910, 10, 5, 3)).toBeCloseTo(10_000, 8);
    expect(presentValue(10, Array(5).fill(equivalentAnnual(5000, 10, 5)) as number[])).toBeCloseTo(5000, 8);
  });
  it('shares a budget by the index, and leaves out a loss', () => {
    expect(shareOutBudget(ps, 100)).toEqual([1, 0.5, 1, 0]);
    expect(shareOutBudget(ps, 500)).toEqual([1, 1, 1, 0]);
  });
  it('finds the best whole set', () => {
    expect(wholeSets(ps, 90)[0]).toEqual({ picks: [0, 1], outlay: 90, npv: 34 });
    expect(wholeSets(ps, 90, [[0, 1]])[0]).toEqual({ picks: [0, 2], outlay: 80, npv: 33 });
  });
});
