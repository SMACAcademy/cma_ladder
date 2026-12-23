import { describe, expect, it } from 'vitest';
import { divide, settle } from '@/engine/accounting/jointVenture';

describe('joint venture', () => {
  it('divides in the agreed ratio', () => {
    expect(divide(20000, [3, 2])).toEqual([12000, 8000]);
    expect(divide(-9000, [2, 1])).toEqual([-6000, -3000]);
  });

  it('settles between two co-venturers, by hand', () => {
    // First: goods 60,000, keeps goods worth 5,000. Second: expenses 4,000, sales 80,000, commission 4,000.
    // Profit 85,000 − 68,000 = 17,000 … shares 1 : 1 = 8,500. Second holds 80,000 − 4,000 − 4,000 − 8,500 = 63,500.
    const r = settle([{ paid: 60000, received: 0, takenOver: 5000 }, { paid: 4000, received: 80000, earned: 4000 }], [1, 1]);
    expect(r).toEqual({ profit: 17000, shares: [8500, 8500], balances: [63500, -63500] });
  });
});
