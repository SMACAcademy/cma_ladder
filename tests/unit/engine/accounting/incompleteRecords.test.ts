import { describe, expect, it } from 'vitest';
import { costOfSales, profitByComparison, salesFromCost } from '@/engine/accounting/incompleteRecords';

describe('incomplete records', () => {
  it('finds a profit or a loss from two capitals', () => {
    expect(profitByComparison({ opening: 1_00_000, closing: 1_30_000, drawings: 24_000, fresh: 10_000 })).toBe(44_000);
    expect(profitByComparison({ opening: 1_00_000, closing: 90_000, drawings: 5000, fresh: 20_000 })).toBe(-25_000);
  });

  it('moves between cost and sales on either base', () => {
    expect(costOfSales(1_25_000, 25, 'cost')).toBe(1_00_000);
    expect(costOfSales(1_25_000, 20, 'sales')).toBe(1_00_000);
    expect(salesFromCost(1_00_000, 25, 'cost')).toBe(1_25_000);
    expect(salesFromCost(1_00_000, 20, 'sales')).toBe(1_25_000);
    expect(() => costOfSales(100, 100, 'sales')).toThrow(RangeError);
    expect(() => salesFromCost(100, -1, 'cost')).toThrow(RangeError);
  });
});
