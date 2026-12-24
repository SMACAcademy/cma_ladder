import { describe, expect, it } from 'vitest';
import { buyBackLimits, drawInOrder, forfeitureEntry, interestOnCalls, lowestReissuePrice, redemptionReserveNeeded, reissueEntry, rightsValue, sharesAllotted, sharesAppliedFor, splitApplicationMoney, sweatEquityEntry, sweatEquityLimit } from '@/engine/accounting/shareCapital';

describe('applications and allotment', () => {
  const terms = { application: 3, allotment: 5, calls: [2, 2] };
  it('uses the excess on allotment first, and refunds the rest unless calls may take it', () => {
    // 40,000 applied, 10,000 allotted: 1,20,000 in, 30,000 for application, 90,000 over.
    const c = { applied: 40_000, allotted: 10_000 };
    expect(splitApplicationMoney(c, terms, false)).toEqual({ received: 120_000, onApplication: 30_000, excess: 90_000, toAllotment: 50_000, toCalls: 0, refund: 40_000, allotmentDue: 50_000, allotmentLeft: 0 });
    expect(splitApplicationMoney(c, terms, true)).toMatchObject({ toCalls: 40_000, refund: 0 });
    expect(splitApplicationMoney({ applied: 50_000, allotted: 10_000 }, terms, true)).toMatchObject({ toCalls: 40_000, refund: 30_000 });
  });
  it('leaves nothing over when shares are allotted in full, and refunds a rejected group', () => {
    expect(splitApplicationMoney({ applied: 500, allotted: 500 }, terms, true)).toMatchObject({ excess: 0, refund: 0, allotmentLeft: 2500 });
    expect(splitApplicationMoney({ applied: 500, allotted: 0 }, terms, true)).toMatchObject({ refund: 1500, toAllotment: 0 });
  });
  it('goes between shares applied for and shares allotted', () => {
    const c = { applied: 15_000, allotted: 10_000 };
    expect(sharesAppliedFor(200, c)).toBe(300);
    expect(sharesAllotted(300, c)).toBe(200);
  });
  it('charges simple interest by the month', () => expect(interestOnCalls(12_000, 10, 3)).toBe(300));
});

describe('forfeiture and reissue', () => {
  it('leaves the premium alone when it was received, and cancels it when it was not', () => {
    // 200 shares of 10, fully called. 4 of capital received on each; the premium of 3 is received, or not.
    expect(forfeitureEntry({ shares: 200, calledUp: 10, capitalReceived: 800, premiumNotReceived: 0 })).toEqual({ capital: 2000, premium: 0, unpaid: 1200, forfeited: 800 });
    expect(forfeitureEntry({ shares: 200, calledUp: 10, capitalReceived: 800, premiumNotReceived: 600 })).toEqual({ capital: 2000, premium: 600, unpaid: 1800, forfeited: 800 });
  });
  it('sends to capital reserve only the profit on the shares reissued', () => {
    expect(reissueEntry({ shares: 150, price: 8, paidUp: 10, forfeitedPerShare: 4 })).toEqual({ bank: 1200, discount: 300, capital: 1500, premium: 0, capitalReserve: 300 });
    expect(reissueEntry({ shares: 150, price: 12, paidUp: 10, forfeitedPerShare: 4 })).toEqual({ bank: 1800, discount: 0, capital: 1500, premium: 300, capitalReserve: 600 });
  });
  it('knows the lowest price', () => {
    expect(lowestReissuePrice(10, 4)).toBe(6);
    expect(() => reissueEntry({ shares: 1, price: 5, paidUp: 10, forfeitedPerShare: 4 })).toThrow(RangeError);
  });
});

describe('rights and bonus', () => {
  it('values a right', () => {
    // 4 × 150 + 1 × 100 = 700 for 5 shares.
    expect(rightsValue({ held: 4, fresh: 1, market: 150, price: 100 })).toEqual({ exRights: 140, perShareHeld: 10, perFreshShare: 40 });
  });
  it('takes reserves in the order given', () => {
    expect(drawInOrder(100, [['a', 30], ['b', 50], ['c', 90]])).toEqual([['a', 30], ['b', 50], ['c', 20]]);
    expect(() => drawInOrder(200, [['a', 30]])).toThrow(RangeError);
  });
});

describe('buy-back', () => {
  const base = { shares: 100_000, face: 10, freeReserves: 2_000_000, price: 20 };
  it('finds the three limits and the least of them', () => {
    // 25,000 shares; 30,00,000 / 4 / 20 = 37,500; (30,00,000 − 24,00,000) / 30 = 20,000.
    expect(buyBackLimits({ ...base, debt: 4_800_000 })).toEqual({ byShares: 25_000, byResources: 37_500, byDebt: 20_000, most: 20_000 });
  });
  it('leaves debts at twice capital and free reserves', () => {
    const { byDebt } = buyBackLimits({ ...base, debt: 4_800_000 });
    const left = 3_000_000 - byDebt * 20 - byDebt * 10;
    expect(4_800_000 / left).toBe(2);
  });
  it('allows none when debts are already too high', () => expect(buyBackLimits({ ...base, debt: 7_000_000 }).most).toBe(0));
  it('counts preference capital in the resources only', () => {
    expect(buyBackLimits({ ...base, preference: 1_000_000, debt: 0 })).toMatchObject({ byShares: 25_000, byResources: 50_000 });
  });
  it('sets aside what a fresh issue has not replaced', () => {
    expect(redemptionReserveNeeded(500_000, 200_000)).toBe(300_000);
    expect(redemptionReserveNeeded(500_000)).toBe(500_000);
    expect(redemptionReserveNeeded(100_000, 200_000)).toBe(0);
  });
});

describe('sweat equity', () => {
  it('splits the fair value into cash, asset and pay', () => {
    expect(sweatEquityEntry({ shares: 5000, face: 10, fair: 60, price: 20, asset: 120_000 })).toEqual({ value: 300_000, cash: 100_000, asset: 120_000, expense: 80_000, capital: 50_000, premium: 250_000 });
  });
  it('takes the higher of the two yearly limits', () => {
    // 15% of 2 crore shares is 30 lakh; 5 crore at 100 is 5 lakh.
    expect(sweatEquityLimit(200_000_000, 10, 100)).toBe(3_000_000);
    expect(sweatEquityLimit(10_000_000, 10, 100)).toBe(500_000);
  });
});
