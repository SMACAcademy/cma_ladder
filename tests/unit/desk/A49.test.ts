import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A49';
import { deskSuite } from './desk.suite';

describe('the written questions of A49', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A49.d1', 'A49.d2', 'A49.d3', 'A49.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  it('gives a whole exam question 14 marks, and a half one 7', () => expect(units.map((u) => u.marks)).toEqual([14, 14, 14, 7]));
  // The second one has a journal and a balance sheet.
  deskSuite(units, { theory: ['A49.d4'], noAccounts: ['A49.d2'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 468 + 309; 60 + 70 + 777 + 35 - 833 - 74; 345 + 30 + 17.5 - 35 - 234; 190 + 18 + 10.5 - 140.4; 22 + 309.
    expect(checkpoints(1)).toEqual({ price: 7_77_000, profit: 35_000, first: 1_23_500, second: 78_100, bank: 3_31_000 });
  });
  it('d2 agrees with a hand working', () => {
    // 125 + 104 + 80 + 66.5 - 65; 320 - 310.5; 23,000 shares; 23,000 x 2; 230 + 46 + 80 + 65.
    expect(checkpoints(2)).toEqual({ net: 3_10_500, gap: 9500, capital: 2_30_000, premium: 46_000, total: 4_21_000 });
  });
  it('d3 agrees with a hand working', () => {
    // 392 + 93 + 66.5 + 22 + 105.5 - 45; 634 - 490 - 24; 46 x 12; 180 - 138; 634 - 552.
    expect(checkpoints(3)).toEqual({ price: 6_34_000, profit: 1_20_000, equity: 5_52_000, top: 42_000, debs: 82_000 });
  });
});
