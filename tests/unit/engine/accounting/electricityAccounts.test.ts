import { describe, expect, it } from 'vitest';
import { interestFor, loanInterest, released, returnOnEquity, securityDeposit, tariffFunding, weightedDepreciation } from '@/engine/accounting/electricityAccounts';

describe('accounts of electricity companies', () => {
  // 10 kW at 50% use 120 units a day. In 75 days that is 9,000 units at ₹ 8.
  it('works out the deposit of a consumer', () => expect(securityDeposit({ kw: 10, loadFactor: 50, days: 75, tariff: 8 })).toBe(72_000));
  it('finds interest for months', () => expect(interestFor(200_000, 9, 6)).toBe(9000));
  it('releases a contribution with the depreciation', () => expect(released(300_000, 1_000_000, 50_000)).toBe(15_000));
  it('counts equity up to 30% of the cost', () => {
    expect(tariffFunding(1000, 400)).toEqual({ equity: 300, loan: 700 });
    expect(tariffFunding(1000, 250)).toEqual({ equity: 250, loan: 750 });
  });
  // Equity 300 grows by 30: average 315.
  it('gives a return on average equity', () => expect(returnOnEquity(300, 100, 10)).toBeCloseTo(31.5, 9));
  // Loan 700 + 70 − 50 = 720: average 710.
  it('charges interest on the average loan', () => expect(loanInterest(700, 100, 50, 10)).toEqual({ closing: 720, interest: 71 }));
  it('leaves freehold land out of the average rate', () => {
    const w = weightedDepreciation([{ cost: 500, rate: 0 }, { cost: 600, rate: 5 }, { cost: 400, rate: 10 }]);
    expect(w).toEqual({ depreciation: 70, cost: 1000, rate: 7.000000000000001 });
  });
});
