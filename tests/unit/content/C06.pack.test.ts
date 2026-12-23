import { describe, expect, it } from 'vitest';
import { ORDER, PROFIT, YEAR, pack } from '@/content/C/C06.pack';
import { templates } from '@/generators/C/C06';
import { packSuite } from './C01.suite';

describe('C06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the cost sheet of the lesson agrees with a hand working', () => {
    expect([YEAR.materialConsumed, YEAR.primeCost, YEAR.worksCost, YEAR.costOfProduction, YEAR.costOfGoodsSold, YEAR.costOfSales]).toEqual([3_20_000, 4_80_000, 5_80_000, 6_38_000, 6_40_000, 6_72_000]);
    // 8,40,000 − 6,72,000, one fifth of the sales.
    expect(PROFIT).toBe(1_68_000);
  });

  it('the rates and the tender of the lesson are right', () => {
    expect([96 / 160, 58 / 580, 32 / 640, 168 / 840]).toEqual([0.6, 0.1, 0.05, 0.2]);
    expect(ORDER).toEqual({ works: 40_000, production: 44_000, cost: 46_200, price: 57_750 });
  });
});
