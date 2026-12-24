import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A36';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[1]);

describe('the written questions of A36', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A36.d1', 'A36.d2', 'A36.d3', 'A36.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures. */
describe('worked by hand', () => {
  it('goods at invoice price with a loss on the way', () => {
    const s = deskSheet(units[0]!, 11);
    expect(cells(s)).toEqual(['240', '1,776', '4,800', '10', '9,000', '920', '1,800', '160', '1,790', '40', '1,830', '45,000']);
    // Cost 1,776 ÷ 1.2 = 1,480. Profit: 3,59,600 − 21,576 − 1,800 − 200 × 1,504.
    expect(values(s)).toEqual({ fee: 21_576, loss: 17_960, stock: 54_000, profit: 3_59_600 - 21_576 - 1800 - 3_00_800, net: 10 * 1500 - 9000, draft: 2_90_304 });
  });

  it('natural loss, theft and bad debts', () => {
    const s = deskSheet(units[1]!, 11);
    expect(cells(s)).toEqual(['2,000', '140', '14,300', '9,500', '3,900', '40', '90', '810', '195', '660', '200', '4,300', '15,000']);
    // 3,03,800 ÷ 1,960 = 155. Profit: 2,89,950 − 1,470 × 155 − 3,900 − 17,397 − 4,300.
    expect(values(s)).toEqual({ rate: 155, theft: 13_950, stock: 62_000, profit: 2_89_950 - 2_27_850 - 3900 - 17_397 - 4300, got: 1_12_700, draft: 2_39_853 });
  });

  it('the ledger of the consignee', () => {
    const s = deskSheet(units[2]!, 11);
    expect(cells(s)).toEqual(['2,30,000', '50,000', '1,22,000', '82,000', '63,800', '1,300', '3,900', '5,900']);
    // Sales 2,04,000. The deposit used is 25% of 1,80,000.
    expect(values(s)).toEqual({ fee: 14_280, due: 13_000, net: 9080, keep: 12_500, draft: 2_04_000 - 45_000 - 5900 - 14_280 });
  });

  it('a second year', () => {
    const s = deskSheet(units[3]!, 11);
    expect(cells(s)).toEqual(['30', '660', '200', '2,400', '800', '5', '90', '80', '100', '3,140', '1,800']);
    // At cost: 5,49,200 − 38,952 − 1,890 − 180 × 1,960 − 660 − 155 × 16.
    expect(values(s)).toEqual({ fee: 38_952, loading: 225 * 980, stock: 1_33_020, profit: 5_49_200 - 38_952 - 1890 - 3_52_800 - 660 - 2480, draft: 5_07_558 });
  });
});
