import { describe, expect, it } from 'vitest';
import { LAMPS, TENDER, pack } from '@/content/C/C05.pack';
import { templates } from '@/generators/C/C05';
import { packSuite } from './C01.suite';

describe('C05 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the lamp maker’s sheet and the tender show the figures quoted in the lesson', () => {
    expect(LAMPS.closing).toBe(40000);
    expect(LAMPS.sheet).toMatchObject({
      materialConsumed: 200000, primeCost: 320000, worksCost: 400000, costOfProduction: 440000, costOfGoodsSold: 400000, costOfSales: 430000, profit: 70000,
    });
    expect(TENDER.onCost).toMatchObject({ primeCost: 30000, worksCost: 36000, costOfSales: 41400, price: 49680 });
    expect(TENDER.onPrice.price).toBe(51750);
  });
});
