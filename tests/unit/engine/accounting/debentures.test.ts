import { describe, expect, it } from 'vitest';
import { debentureInterest, debentureIssue, lessTax, marketPurchase, outstandingEachYear, redemptionDeposit, redemptionReserve, sinkingFund, writeOff } from '@/engine/accounting/debentures';

describe('debentures', () => {
  it('splits an issue into cash, discount or premium, and the loss with the premium on redemption', () => {
    expect(debentureIssue({ nominal: 500_000, discount: 6, onRedemption: 4 })).toEqual({ cash: 470_000, discount: 30_000, premium: 0, onRedemption: 20_000, loss: 50_000 });
    expect(debentureIssue({ nominal: 500_000, premium: 10, onRedemption: 4 })).toEqual({ cash: 550_000, discount: 0, premium: 50_000, onRedemption: 20_000, loss: 20_000 });
    expect(() => debentureIssue({ nominal: 1, discount: 1, premium: 1 })).toThrow(RangeError);
  });

  it('charges interest on the face value and deducts tax from it', () => {
    expect(debentureInterest(800_000, 9, 6)).toBe(36_000);
    expect(lessTax(36_000, 10)).toEqual({ tax: 3600, net: 32_400 });
  });

  it('writes a loss off equally or by the debentures outstanding', () => {
    const during = outstandingEachYear(300_000, [0, 100_000, 100_000, 100_000]);
    expect(during).toEqual([300_000, 300_000, 200_000, 100_000]);
    expect(writeOff(18_000, during)).toEqual([6000, 6000, 4000, 2000]);
    expect(writeOff(18_000, [1, 1, 1])).toEqual([6000, 6000, 6000]);
  });

  it('finds the reserve and the deposit', () => {
    expect(redemptionReserve(2_000_000)).toBe(200_000);
    expect(redemptionDeposit(800_000)).toBe(120_000);
  });

  it('keeps interest apart from the cost of debentures bought in the market', () => {
    const p = { nominal: 100_000, price: 97, rate: 12, months: 2 } as const;
    expect(marketPurchase({ ...p, quoted: 'ex-interest' })).toEqual({ interest: 2000, cost: 97_000, paid: 99_000, profit: 3000 });
    expect(marketPurchase({ ...p, quoted: 'cum-interest' })).toEqual({ interest: 2000, cost: 95_000, paid: 97_000, profit: 5000 });
  });

  it('builds a sinking fund', () => {
    expect(sinkingFund(100_000, 10, 3)).toEqual([
      { opening: 0, interest: 0, contribution: 100_000, closing: 100_000, invested: 100_000 },
      { opening: 100_000, interest: 10_000, contribution: 100_000, closing: 210_000, invested: 110_000 },
      { opening: 210_000, interest: 21_000, contribution: 100_000, closing: 331_000, invested: 0 },
    ]);
  });
});
