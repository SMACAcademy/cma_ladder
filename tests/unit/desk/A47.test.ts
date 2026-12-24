import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A47';
import { deskSuite } from './desk.suite';

describe('the written questions of A47', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A47.d1', 'A47.d2', 'A47.d3', 'A47.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  it('gives a whole exam question 14 marks, and a half one 7', () => expect(units.map((u) => u.marks)).toEqual([14, 7, 14, 7]));
  // Statements in columns, and no ledger accounts.
  deskSuite(units, { theory: ['A47.d4'], noAccounts: ['A47.d1', 'A47.d2', 'A47.d3'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 70,000 - 2 x 16,000; 2 x 9,000; 12 + 86 - 6 - 65 - 18; 9,000 + 2/5 of 20,000; 1,64,000 - 89,000; 16,000 - 12,500.
    expect(checkpoints(1)).toEqual({ surplus: 38_000, alone: 18_000, april: 9000, may: 17_000, loss: 75_000, last: 3500 });
  });
  it('d2 agrees with a hand working', () => {
    // 1,38,500 - 45,500; 15,500 - 10,500; 80,000 - 46,500 - 3,000; 93,000 - 36,000; 49,500 - 28,500.
    expect(checkpoints(2)).toEqual({ max: 93_000, lack: 5000, pay: 30_500, two: 57_000, end: 21_000 });
  });
  it('d3 agrees with a hand working', () => {
    // 40% of 90,000; two thirds of 10,500; 60,000 - 10,500; 80,000 - 4/9 of 49,500.
    expect(checkpoints(3)).toEqual({ open: 30_000, trade: 36_000, loan: 7000, cap: 49_500, loss: 58_000 });
  });
});
