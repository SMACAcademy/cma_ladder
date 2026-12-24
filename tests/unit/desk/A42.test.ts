import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A42';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A42.d${n}`)!;

describe('the written questions of A42', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A42.d1', 'A42.d2', 'A42.d3', 'A42.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  deskSuite(units, { theory: ['A42.d4'] });

  // Worked by hand from the printed question of seed 11.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(unit(n), 11).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // Loan 1,30,000 x 6% x 9/12; drawings 60,000 x 8% x 6.5/12; 2,01,210 - 5,850 + 2,600 + 2,040 - 55,000 - 30,000 - 10,000.
    // 8,000 + 35,000 + 63,000 - 60,000 - 2,600 and -7,000 + 20,000 + 30,000 + 42,000 - 68,000 - 2,040.
    expect(checkpoints(1)).toEqual({ loan: 5850, iod: 2600, left: 1_05_000, first: 43_400, second: 14_960 });
  });
  it('d2 agrees with a hand working', () => {
    // 2,97,000 x 10/110; 2,97,000 - 27,000 - 40,000; 35,500 - 23,000; 1,15,000 - 7,500; 3,00,000 + 15,000 + 87,000 - 16,000 - 25,000.
    expect(checkpoints(2)).toEqual({ commission: 27_000, left: 2_30_000, gap: 12_500, first: 1_07_500, closing: 3_61_000 });
  });
  it('d3 agrees with a hand working', () => {
    // 7,60,000 - 88,000 - 72,000; 7,60,000 - 55,000; 32,000 + 3,00,000; 20,000 + 2,35,000; and 2,16,000 against 2,50,000.
    expect(checkpoints(3)).toEqual({ left: 6_00_000, leftWrong: 7_05_000, due: 3_32_000, given: 2_55_000, entry: 77_000, last: 34_000 });
  });
});
