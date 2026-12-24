import { describe, expect, it } from 'vitest';
import { commissionOn, profitInStock } from '@/engine/accounting/finalAccounts';

describe('final accounts helpers', () => {
  it('works a commission before and after charging it', () => {
    expect(commissionOn(1_10_000, 10, 'before')).toBe(11_000);
    expect(commissionOn(1_10_000, 10, 'after')).toBe(10_000);
    // After charging, the commission is the stated percentage of what is left.
    const c = commissionOn(63_000, 5, 'after');
    expect(c).toBe((63_000 - c) * 0.05);
    expect(commissionOn(-5000, 10, 'before')).toBe(0);
    expect(() => commissionOn(100, -1, 'before')).toThrow(RangeError);
  });

  it('finds the profit inside a stock', () => {
    expect(profitInStock(60_000, 20)).toBe(10_000);
    expect(profitInStock(60_000, 0)).toBe(0);
    expect(() => profitInStock(60_000, -5)).toThrow(RangeError);
  });
});
