import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A70';
import { deskSuite } from './desk.suite';

describe('the written questions of A70', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A70.d1', 'A70.d2', 'A70.d3', 'A70.d4', 'A70.d5']));
  deskSuite(units, { theory: ['A70.d5'], noAccounts: ['A70.d1', 'A70.d2'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('four issues: worked by hand at seed 7', () => {
    // 5,500 at 96 / 100; 5,500 at 100 / 102; 2,500 at 98 / 106; 6,500 at 105 / 106.
    expect(values(1)).toEqual({ both: 2500 * 8, bank: 528_000 + 550_000 + 245_000 + 682_500, lost: 22_000 + 11_000 + 20_000 + 39_000, premium: 32_500, owed: 11_000 + 15_000 + 39_000 });
  });

  it('business and collateral: worked by hand at seed 7', () => {
    expect(values(2)).toEqual({ gap: 940_000 - 110_000 - 758_000, n: 708_000 / 120, diff: 5900 * 20, debt: 590_000 + 637_500 });
  });

  it('interest with tax: worked by hand at seed 7', () => {
    expect(values(3)).toEqual({ a: 80_000, paid: 72_000, b: 80_000 + 32_000, year: 192_000, tax: 11_200 });
  });

  it('loss on issue: worked by hand at seed 7', () => {
    // 5% of 27,00,000, shared 3 : 3 : 2 : 1.
    expect(values(4)).toEqual({ loss: 135_000, one: 45_000, last: 15_000, left: 45_000, current: 30_000 });
  });

  it('puts the loss written off under Finance Costs, and not under depreciation', () => {
    const s = deskSheet(units[3]!, 7);
    expect(s.answer.map((b) => b.text).join('\n')).toContain('₹ 45,000 written off in the year is a part of Finance Costs');
  });
});
