import { describe, expect, it } from 'vitest';
import { addMonths, day, daysBetween, dueDate, forDays, forMonths, renewedBill, secondBill } from '@/engine/accounting/bills';

describe('due dates', () => {
  it('adds calendar months and three days of grace', () => {
    expect(dueDate(day(2026, 3, 9), { months: 2 })).toEqual(day(2026, 5, 12));
    expect(addMonths(day(2025, 11, 30), 3)).toEqual(day(2026, 2, 28));
    expect(dueDate(day(2025, 12, 31), { months: 2 })).toEqual(day(2026, 3, 3));
  });

  it('counts days without the first one', () => {
    // 19 days are left in March, 30 in April, 31 in May; 90 days end on 10 June.
    expect(dueDate(day(2026, 3, 12), { days: 90 })).toEqual(day(2026, 6, 13));
    expect(daysBetween(day(2026, 4, 2), day(2026, 6, 13))).toBe(72);
  });

  it('moves back from a public holiday, and over a Sunday before it', () => {
    const republic = (d: Date) => d.getUTCMonth() === 0 && d.getUTCDate() === 26;
    expect(dueDate(day(2026, 11, 23), { months: 2 }, republic)).toEqual(day(2027, 1, 25));
    // 26 January 2026 is a Monday.
    expect(dueDate(day(2025, 11, 23), { months: 2 }, republic)).toEqual(day(2026, 1, 24));
  });
});

describe('interest and accommodation', () => {
  it('works interest by months and by days', () => {
    expect(forMonths(60_000, 9, 4)).toBe(1800);
    expect(forDays(73_000, 10, 72)).toBeCloseTo(1440, 9);
    // 40,000 + 200 − 10,200 = 30,000, and 3 months at 12%.
    expect(renewedBill(40_200, 10_200, 12, 3)).toBe(30_900);
  });

  it('settles a first bill out of a second', () => {
    // Shares 2 : 1. First bill 30,000; the second, 45,000, brings 44,100.
    const s = secondBill(30_000, 45_000, 900, 2 / 3);
    expect(s.ownPartOfFirst).toBeCloseTo(20_000, 6);
    expect(s.remitted).toBeCloseTo(9400, 6);
    // All that is owed is two thirds of the second bill.
    expect(s.owed).toBeCloseTo(30_000, 6);
  });
});
