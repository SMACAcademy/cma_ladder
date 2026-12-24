import { describe, expect, it } from 'vitest';
import {
  adjustForChange, annuityFactor, appropriate, averageProfit, capitalsInRatio, changeInShares, commissionAfterItself, gainingRatio, goodwillByAnnuity,
  goodwillByAverage, goodwillByCapitalising, goodwillBySuperProfit, goodwillFromSuperProfit, hiddenGoodwill, interestOnDrawings, loanInstalments,
  memorandumRevaluation, pastAdjustment, policyAtSurrenderValue, policyOnDeath, profitBySales, profitByTime, ratioAfterAdmission, ratioAfterGifts, ratioAfterLeaving,
  ratioOf, ratioText, revaluationProfit, sacrificingRatio, section37, shareOut, sharesOf, superProfit, wholeCapital, withGuarantee,
} from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';

const f = (n: number, d: number) => new Fraction(n, d);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('shares and ratios', () => {
  it('turns ratios into shares and back', () => {
    expect(sharesOf([3, 2]).map(String)).toEqual(['3/5', '2/5']);
    expect(ratioOf([f(1, 2), f(1, 3), f(1, 6)])).toEqual([3, 2, 1]);
    expect(ratioText([6, 4, 5])).toBe('6:4:5');
    expect(shareOut(90_000, [4, 3, 2])).toEqual([40_000, 30_000, 20_000]);
  });

  it('finds what is given up and what is gained', () => {
    // 3/5 − 2/4 = 2/20 and 2/5 − 1/4 = 3/20.
    expect(changeInShares([3, 2, 0], [2, 1, 1]).map(String)).toEqual(['1/10', '3/20', '-1/4']);
    expect(sacrificingRatio([3, 2, 0], [2, 1, 1])).toEqual([2, 3, 0]);
    expect(gainingRatio([3, 2, 0], [2, 1, 1])).toEqual([0, 0, 1]);
    // 4:3:2 becomes 5:0:3 (partner 2 goes): 5/8 − 4/9 = 13/72, 3/8 − 2/9 = 11/72.
    expect(gainingRatio([4, 3, 2], [5, 0, 3])).toEqual([13, 0, 11]);
    // An old partner can gain when another is admitted.
    expect(gainingRatio([5, 1, 0], [2, 1, 1])).toEqual([0, 1, 3]);
  });

  it('works out the new ratio on admission', () => {
    expect(ratioAfterAdmission([3, 2], f(1, 6))).toEqual([3, 2, 1]);
    expect(ratioAfterAdmission([3, 2], f(1, 4), [1, 1])).toEqual([19, 11, 10]);
    expect(ratioAfterGifts([3, 2], [f(1, 10), f(1, 10)])).toEqual([5, 3, 2]);
    // A partner who keeps the old share gives nothing.
    expect(ratioAfterAdmission([4, 3, 2], f(1, 9), [1, 1, 0])).toEqual([7, 5, 4, 2]);
  });

  it('works out the new ratio when a partner leaves', () => {
    expect(ratioAfterLeaving([4, 3, 2], 1)).toEqual([2, 0, 1]);
    expect(ratioAfterLeaving([4, 3, 2], 1, [1, 0, 2])).toEqual([5, 0, 4]);
    expect(gainingRatio([4, 3, 2], ratioAfterLeaving([4, 3, 2], 1))).toEqual([2, 0, 1]);
  });
});

describe('the profit of a year', () => {
  it('appropriates interest, salary and the rest', () => {
    const y = appropriate({ profit: 1_50_000, ratio: [3, 2], interestOnCapital: [20_000, 15_000], salaries: [0, 24_000], interestOnDrawings: [1500, 1500] });
    expect(y.divisible).toBe(94_000);
    expect(y.shares).toEqual([56_400, 37_600]);
    expect(y.credit).toEqual([74_900, 75_100]);
    expect(sum(y.credit)).toBe(1_50_000);
  });

  it('gives a small profit out in proportion to what is due', () => {
    const y = appropriate({ profit: 21_000, ratio: [1, 1], interestOnCapital: [20_000, 10_000] });
    expect(y.interestOnCapital).toEqual([14_000, 7000]);
    expect(y.shares).toEqual([0, 0]);
  });

  it('interest on drawings, commission, guarantee and past adjustment', () => {
    expect(interestOnDrawings(1_20_000, 10, 6.5)).toBe(6500);
    expect(commissionAfterItself(2_10_000, 5)).toBe(10_000);
    expect(withGuarantee([50_000, 30_000, 20_000], 2, 28_000, [5, 3, 0])).toEqual({ shortfall: 8000, shares: [45_000, 27_000, 28_000] });
    expect(withGuarantee([50_000, 30_000, 20_000], 2, 15_000, [1, 1, 0]).shares).toEqual([50_000, 30_000, 20_000]);
    expect(pastAdjustment([40_000, 35_000], [45_000, 30_000])).toEqual([-5000, 5000]);
  });
});

describe('goodwill', () => {
  it('by each method', () => {
    expect(averageProfit([40_000, -10_000, 60_000])).toBe(30_000);
    expect(averageProfit([30_000, 36_000, 48_000], [1, 2, 3])).toBe(41_000);
    expect(goodwillByAverage(41_000, 2)).toBe(82_000);
    expect(superProfit(80_000, 5_00_000, 12)).toBe(20_000);
    expect(goodwillBySuperProfit(20_000, 3)).toBe(60_000);
    expect(goodwillByCapitalising(80_000, 5_00_000, 12.5)).toBe(1_40_000);
    // Both ways of capitalising give the same value.
    expect(goodwillFromSuperProfit(superProfit(80_000, 5_00_000, 12.5), 12.5)).toBe(1_40_000);
    // 0.909091 + 0.826446 + 0.751315
    expect(annuityFactor(10, 3)).toBeCloseTo(2.486852, 6);
    expect(goodwillByAnnuity(20_000, 2.487)).toBeCloseTo(49_740, 6);
    // ₹ 90,000 for a quarter points to ₹ 3,60,000; the capitals are ₹ 3,20,000.
    expect(hiddenGoodwill(90_000, f(1, 4), 2_30_000)).toBe(40_000);
  });

  it('adjusts through the capital accounts', () => {
    expect(adjustForChange(80_000, [3, 2, 0], [2, 1, 1])).toEqual([8000, 12_000, -20_000]);
    expect(adjustForChange(72_000, [4, 3, 2], [5, 0, 3])).toEqual([-13_000, 24_000, -11_000]);
  });
});

describe('revaluation and capitals', () => {
  it('revalues for good or in a memorandum', () => {
    expect(revaluationProfit({ assets: [50_000, -8000, -2000], liabilities: [4000, -1000] })).toBe(37_000);
    const m = memorandumRevaluation(60_000, [3, 2, 0], [2, 1, 1]);
    expect(m).toEqual({ credited: [36_000, 24_000, 0], writtenBack: [30_000, 15_000, 15_000], net: [6000, 9000, -15_000] });
    expect(m.net).toEqual(adjustForChange(60_000, [3, 2, 0], [2, 1, 1]));
  });

  it('brings the capitals into the new ratio', () => {
    expect(wholeCapital(75_000, f(1, 5))).toBe(3_75_000);
    expect(capitalsInRatio(4_00_000, [2, 1, 1], [2_20_000, 85_000, 1_00_000])).toEqual({ wanted: [2_00_000, 1_00_000, 1_00_000], change: [-20_000, 15_000, 0] });
  });
});

describe('a partner who has left', () => {
  it('section 37, and the profit up to a death', () => {
    expect(section37({ unpaid: 1_00_000, months: 6, profitSince: 60_000, othersCapital: 3_00_000 })).toEqual({ interest: 3000, profit: 15_000 });
    expect(profitByTime(1_20_000, 4)).toBe(40_000);
    expect(profitBySales(90_000, 6_00_000, 2_00_000)).toBe(30_000);
  });

  it('pays a loan in equal parts with interest', () => {
    const rows = loanInstalments(90_000, 10, 3);
    expect(rows.map((r) => r.interest)).toEqual([9000, 6000, 3000]);
    expect(rows.map((r) => r.paid)).toEqual([39_000, 36_000, 33_000]);
    expect(rows.at(-1)?.closing).toBe(0);
  });

  it('keeps a joint life policy at its surrender value', () => {
    expect(policyAtSurrenderValue(12_000, [0, 3000, 8000])).toEqual([
      { opening: 0, premium: 12_000, writtenOff: 12_000, closing: 0 },
      { opening: 0, premium: 12_000, writtenOff: 9000, closing: 3000 },
      { opening: 3000, premium: 12_000, writtenOff: 7000, closing: 8000 },
    ]);
  });

  it('a policy paid on a death: in no books, at surrender value, and with a reserve', () => {
    expect(policyOnDeath({ money: 3_00_000 })).toBe(3_00_000);
    // 3,00,000 - 42,000 - 18,000; the reserve of 42,000 comes back to the partners.
    expect(policyOnDeath({ money: 3_00_000, bookValue: 42_000, premium: 18_000 })).toBe(2_40_000);
    expect(policyOnDeath({ money: 3_00_000, bookValue: 42_000, premium: 18_000, reserve: 42_000 })).toBe(2_82_000);
  });
});
