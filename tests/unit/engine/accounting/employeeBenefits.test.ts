import { describe, expect, it } from 'vitest';
import { chargeUnderAs15, pastServiceAs15, pastServiceIndAs, planAsset, planYear, projectedUnitCredit, wagesUnderCodes, type PlanYear } from '@/engine/accounting/employeeBenefits';

const plan: PlanYear = {
  obligation: { opening: 5_000_000, service: 600_000, paid: 300_000, closing: 5_850_000 },
  assets: { opening: 4_000_000, contributed: 500_000, paid: 300_000, closing: 4_600_000 },
  rate: 8,
};

describe('employee benefits', () => {
  it('projected unit credit ends at the full benefit', () => {
    const y = projectedUnitCredit(121_000, 10, 3);
    expect(y.map((x) => [x.opening, x.interest, x.service, x.closing].map(Math.round))).toEqual([
      [0, 0, 100_000, 100_000],
      [100_000, 10_000, 110_000, 220_000],
      [220_000, 22_000, 121_000, 363_000],
    ]);
  });

  it('a year of a plan is right by hand, and the liability reconciles', () => {
    const r = planYear(plan);
    expect([r.interestCost, r.interestIncome, r.netInterest]).toEqual([400_000, 320_000, 80_000]);
    // 58,50,000 against 57,00,000; 46,00,000 against 45,20,000.
    expect([r.actuarialLoss, r.excessReturn, r.actualReturn]).toEqual([150_000, 80_000, 400_000]);
    expect([r.profitOrLoss, r.oci]).toEqual([680_000, 70_000]);
    expect(r.openingLiability + r.profitOrLoss + r.oci - plan.assets.contributed).toBe(r.closingLiability);
  });

  it('AS 15 charges the same total whatever return was expected', () => {
    expect(chargeUnderAs15(plan, 360_000)).toBe(750_000);
    expect(chargeUnderAs15(plan, 100_000)).toBe(750_000);
  });

  it('past service cost, ceiling and wages', () => {
    expect(pastServiceIndAs(600_000, 300_000)).toBe(900_000);
    expect(pastServiceAs15(600_000, 300_000, 3)).toBe(700_000);
    expect([planAsset(220_000, 190_000), planAsset(150_000, 190_000), planAsset(-5, 10)]).toEqual([190_000, 150_000, 0]);
    expect([wagesUnderCodes(35_000, 65_000), wagesUnderCodes(60_000, 40_000), wagesUnderCodes(50_000, 50_000)]).toEqual([50_000, 60_000, 50_000]);
  });
});
