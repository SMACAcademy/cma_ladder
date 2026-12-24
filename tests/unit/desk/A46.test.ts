import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A46';
import { deskSuite } from './desk.suite';

describe('the written questions of A46', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A46.d1', 'A46.d2', 'A46.d3', 'A46.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  it('gives a whole exam question 14 marks, and a half one 7', () => expect(units.map((u) => u.marks)).toEqual([14, 14, 14, 7]));
  deskSuite(units, { theory: ['A46.d4'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // Net assets sold or taken 5,77,000 for 5,68,000, discount 4,500, fixed sum 11,500; 180 + 12 - 8 - 28; 170 + 6 - 4 + 19; 100 + 6 - 4 + 11.5 - 7.5.
    expect(checkpoints(1)).toEqual({ loss: 16_000, first: 1_56_000, second: 1_91_000, third: 1_06_000, bank: 5_66_000 });
  });
  it('d3 agrees with a hand working', () => {
    // 3,50,000 + 8,000 - 1,81,000; 12,000 + 5,000; 5 + 181 + 17 - 8; three quarters of 1,90,000; a quarter of 2,60,000.
    expect(checkpoints(3)).toEqual({ loss: 1_77_000, estates: 17_000, paid: 1_95_000, trade: 1_42_500, gap: 65_000 });
  });
});
