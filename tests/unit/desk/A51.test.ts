import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A51';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
const cells = (s: DeskSheet) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => r[1]);

describe('the written questions of A51', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A51.d1', 'A51.d2', 'A51.d3', 'A51.d4']));
  deskSuite(units);
});

/** One question of each kind worked by hand from its printed figures. */
describe('worked by hand', () => {
  it('the lessee', () => {
    const s = deskSheet(units[0]!, 11);
    expect(cells(s)).toEqual(['2,80,000', '70,000', '60,000', '9,33,320', '13,000']);
    // 12%, 4 years: 2,80,000 × 3.038 + 70,000 × 0.636; with 13,000, over 4 years; 12% of the liability.
    expect(values(s)).toEqual({ start: 8_95_160, dep: 2_27_040, charge: 1_07_419, left: 7_22_579, cost: 3_34_459 });
  });

  it('the lessor', () => {
    const s = deskSheet(units[1]!, 11);
    expect(cells(s)).toEqual(['5,54,850', '70,000']);
    // 10%, 4 years: 70,000 × 0.683 = 47,810; 5,07,040 ÷ 3.169; 7,10,000 − 5,54,850.
    expect(values(s)).toEqual({ need: 5_07_040, rent: 1_60_000, unearned: 1_55_150, income: 55_485, left: 4_50_335 });
  });

  it('four offers for a sale and leaseback', () => {
    const s = deskSheet(units[2]!, 11);
    expect(s.prompt.text).toContain('₹ 9,10,000');
    expect(s.prompt.tables?.[0]?.rows.map((r) => r.slice(1, 3))).toEqual([['14,30,000', '14,30,000'], ['10,00,000', '11,70,000'], ['8,00,000', '9,00,000'], ['9,80,000', '7,10,000']]);
    expect(values(s)).toEqual({ q1: 90_000, q2: 1_70_000, r1: 1_10_000, r2: 1_00_000, s: 2_00_000, b: 5_20_000 / 4 });
  });

  it('one office under both standards', () => {
    const s = deskSheet(units[3]!, 11);
    expect(cells(s)).toEqual(['3,30,000', '3,50,000', '3,70,000']);
    // 8%: 3,05,580 + 2,99,950 + 2,93,780; interest 71,944.80; depreciation 2,99,770.
    expect(values(s)).toEqual({ even: 3_50_000, owed: 20_000, start: 8_99_310, interest: 71_945, cost: 3_71_715 });
  });
});
