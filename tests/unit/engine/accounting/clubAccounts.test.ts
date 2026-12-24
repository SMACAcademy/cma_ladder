import { describe, expect, it } from 'vitest';
import { lifeFeeLeft, subscriptionIncome, subscriptionsReceived } from '@/engine/accounting/clubAccounts';

describe('club accounts', () => {
  const b = { dueStart: 9000, dueEnd: 12_000, aheadStart: 4000, aheadEnd: 6000, writtenOff: 1500 };

  it('turns the income of the year into cash and back', () => {
    // 2,00,000 − 4,000 paid last year − 12,000 unpaid = 1,84,000, and 7,500 of arrears and 6,000 for next year.
    expect(subscriptionsReceived(2_00_000, b)).toBe(1_97_500);
    expect(subscriptionIncome(1_97_500, b)).toBe(2_00_000);
  });

  it('spreads a life membership fee', () => {
    expect(lifeFeeLeft(12_000, 10, 3)).toBe(8400);
    expect(lifeFeeLeft(12_000, 10, 12)).toBe(0);
    expect(() => lifeFeeLeft(12_000, 0, 1)).toThrow(RangeError);
    expect(() => lifeFeeLeft(12_000, 10, -1)).toThrow(RangeError);
  });
});
