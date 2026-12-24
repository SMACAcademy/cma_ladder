import { describe, expect, it } from 'vitest';
import { FACTORY, SHOP, pack } from '@/content/A/A38.pack';
import { templates } from '@/generators/A/A38';
import { packSuite } from './C01.suite';

describe('A38 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the worked examples agree with a hand working', () => {
    const { t } = SHOP;
    expect(t.stock + t.purchases + t.wages + t.salaries + t.insurance + t.bad + t.drawings + t.furniture + t.debtors + t.bank).toBe(6_70_000);
    expect(t.sales + t.provision + t.creditors + t.capital).toBe(6_70_000);
    // 4,45,000 + 69,000 + 15,000 − 50,000 − 2,96,000 − 20,000; then 52,000, 7,000, 3,000, 8,000 and 5,000.
    expect([SHOP.gross, SHOP.before, SHOP.commission, SHOP.net]).toEqual([1_63_000, 88_000, 8000, 80_000]);
    expect([SHOP.assets, SHOP.liabilities]).toEqual([2_58_000, 2_58_000]);
    expect([FACTORY.cost, FACTORY.loaded, FACTORY.gross, FACTORY.was, FACTORY.now, FACTORY.net]).toEqual([2_60_000, 65_000, 1_00_000, 10_000, 15_000, 1_00_000]);
    expect(4_00_000 - (40_000 + 2_60_000 - 60_000) - 60_000).toBe(FACTORY.net);
  });
});
