import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A48';
import { deskSuite } from './desk.suite';

describe('the written questions of A48', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A48.d1', 'A48.d2', 'A48.d3', 'A48.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  it('gives a whole exam question 14 marks, and a half one 7', () => expect(units.map((u) => u.marks)).toEqual([7, 14, 14, 7]));
  // The third one has a statement of capitals and a balance sheet.
  deskSuite(units, { theory: ['A48.d4'], noAccounts: ['A48.d3'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 110 + 37 + 65 + 30 - 40; 202 + 18 + 22 - 2.5 - 204; 95 + 9 + 21.3 - 18 - 11.7; the rest.
    expect(checkpoints(1)).toEqual({ price: 2_02_000, profit: 35_500, first: 95_600, second: 1_06_400 });
  });
  it('d2 agrees with a hand working', () => {
    // 70 + 44 + 15 + 16 - 28; 117 - 102; 155 + 10 + 12; 105 + 5 + 6; 177 + 116 + 117 + 63.
    expect(checkpoints(2)).toEqual({ price: 1_17_000, gain: 15_000, first: 1_77_000, second: 1_16_000, total: 4_73_000 });
  });
  it('d3 agrees with a hand working', () => {
    // 120 + 22.5; less 3/8 of 92; 156 - 108; 36 + 83 - 81.5; 416 + 66.
    expect(checkpoints(3)).toEqual({ before: 1_42_500, have: 1_08_000, cash: 48_000, bank: 37_500, total: 4_82_000 });
  });
});
