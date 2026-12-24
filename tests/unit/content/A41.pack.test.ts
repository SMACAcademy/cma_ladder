import { describe, expect, it } from 'vitest';
import { SHOP, TILL, pack } from '@/content/A/A41.pack';
import { templates } from '@/generators/A/A41';
import { packSuite } from './C01.suite';

describe('A41 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the worked examples agree with a hand working', () => {
    expect([SHOP.opening, SHOP.credit, SHOP.bought, SHOP.bank]).toEqual([1_40_000, 2_20_000, 2_00_000, 32_000]);
    // 3,10,000 + 60,000 − 50,000 − 1,95,000 = 1,25,000; + 1,000 − 48,000 − 3,000 − 2,000 − 6,000 = 67,000.
    expect([SHOP.gross, SHOP.profit, SHOP.closing]).toEqual([1_25_000, 67_000, 1_66_000]);
    expect([SHOP.total, 54_000 + 60_000 + 50_000 + 32_000]).toEqual([1_96_000, 1_96_000]);
    // 2,000 + 1,10,000 − 84,000 − 15,000 − 1,000; at 25% on sales the sales are 3,20,000.
    expect([TILL.sales, TILL.cash, TILL.missing, TILL.other, TILL.otherMissing]).toEqual([3_00_000, 1_10_000, 12_000, 3_20_000, 32_000]);
  });
});
