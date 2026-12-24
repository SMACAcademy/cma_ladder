import { describe, expect, it } from 'vitest';
import { at, capitalRatio, daysBetween, discountEarned, doubtfulProvision, dueDate, rebateOnBill, riskWeighted, tier2FromProvisions } from '@/engine/accounting/bankAccounts';

const day = (s: string) => new Date(`${s}T00:00:00Z`);

describe('provisions', () => {
  it('takes the security first, then the guarantee', () => {
    // 80 − 30 = 50; half guaranteed; 25 bare; 40% of 30 is 12.
    expect(doubtfulProvision({ outstanding: 80, security: 30, cover: 50 }, 'oneToThree')).toEqual({ secured: 30, uncovered: 50, guaranteed: 25, bare: 25, onSecured: 12, provision: 37 });
    expect(doubtfulProvision({ outstanding: 80, security: 30, cover: 50, coverLimit: 10 }, 'upToOne').provision).toBe(40 + 7.5);
    expect(doubtfulProvision({ outstanding: 80, security: 100 }, 'overThree').provision).toBe(80);
  });
  it('leaves no binary dust', () => expect(at(1234, 0.4)).toBe(4.936));
});

describe('bills', () => {
  it('finds due dates with grace, and at the end of a short month', () => {
    expect(dueDate(day('2026-01-12'), 3)).toEqual(day('2026-04-15'));
    expect(dueDate(day('2025-11-30'), 3)).toEqual(day('2026-03-03'));
    expect(daysBetween(day('2026-03-31'), day('2026-04-15'))).toBe(15);
  });
  it('splits the discount', () => {
    expect(rebateOnBill(73_000, 10, 40)).toBeCloseTo(800);
    expect(discountEarned(20, 300, 45)).toBe(275);
  });
});

describe('capital', () => {
  it('weighs assets and items outside the Balance Sheet', () => {
    expect(riskWeighted([{ amount: 100, weight: 0 }, { amount: 200, weight: 20 }, { amount: 300, weight: 100 }, { amount: 80, weight: 100, conversion: 50 }])).toBe(380);
    expect(capitalRatio(38, 380)).toBeCloseTo(10);
    expect(tier2FromProvisions(9, 400, 1.25)).toBe(5);
  });
});
