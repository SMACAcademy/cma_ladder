import { describe, expect, it } from 'vitest';
import { BOUGHT, CASH, MADE, PAID, PROFIT, RECEIVED, USED, pack } from '@/content/C/C28.pack';
import { templates } from '@/generators/C/C28';
import { packSuite } from './C01.suite';

describe('C28 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 4,000 + 1,200 - 800; 6,000 + 2,000 - 1,200; 10,000 + 1,000 - 2,000. All stock changes: 20,000 + 1,000 - 800 = 20,200.
    expect(MADE).toEqual([4400, 6800, 9000]);
    expect(USED).toEqual([2200, 3400, 4500]);
    expect(BOUGHT).toEqual([2200 + 200, 3400 + 400, 4500 - 900]);
    // 1,92,000 + 2,52,000; 2,88,000 + 2,88,000; 4,80,000 + 4,32,000.
    expect(RECEIVED).toEqual([444_000, 576_000, 912_000]);
    // Steel, wages, overheads without depreciation, press.
    expect(PAID).toEqual([210_000 + 176_000 + 100_000, 240_000 + 272_000 + 100_000 + 100_000, 380_000 + 360_000 + 100_000]);
    expect(CASH).toEqual([38_000, -98_000, -26_000]);
    // 20,000 boxes at 30 contribution each, less 3,60,000.
    expect(PROFIT).toBe(240_000);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['₹ 98,000 short', 'overdraft of **₹ 1,18,000**', '₹ 7,20,000 of June’s sales', '"Closing balance","38,000","(98,000)","(26,000)"', '"Opening balance","80,000","38,000","(98,000)"']) expect(text).toContain(s);
  });

  it('profit turned into cash another way gives the same fall', () => {
    // Profit + depreciation - rise in debtors - rise in stocks + rise in creditors - press.
    const debtors = 0.6 * (1_200_000 - 420_000);
    const stocks = (1000 - 800) * 90 + (700 - 1000) * 100;
    const creditors = 360_000 - 210_000;
    expect(PROFIT + 60_000 - debtors - stocks + creditors - 100_000).toBe(-26_000 - 80_000);
  });
});
