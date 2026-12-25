import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A71';
import { deskSuite } from './desk.suite';

describe('the written questions of A71', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A71.d1', 'A71.d2', 'A71.d3', 'A71.d4', 'A71.d5']));
  deskSuite(units, { theory: ['A71.d5'], noAccounts: ['A71.d4'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('redemption in one sum: worked by hand at seed 7', () => {
    expect(values(1)).toEqual({ move: 460_000 - 290_000, put: 690_000, got: 31_050, due: 4_600_000 + 92_000, general: 210_000 + 460_000 });
  });

  it('own debentures: worked by hand at seed 7', () => {
    // 1,800 at 96 cum-interest, four months of 10%.
    expect(values(2)).toEqual({ interest: 6000, cost: 172_800 - 6000, own: 3000 + 9000, paid: 91_000, profit: 180_000 - 166_800 });
  });

  it('sinking fund: worked by hand at seed 7', () => {
    expect(units[2]!.marks).toBe(14);
    expect(values(3)).toEqual({ y1: 27_000, held: 927_000, y2: 55_620, gain: 13_000, free: 927_000 + 55_620 + 450_000 - 13_000 - 56_000 });
  });

  it('conversion: worked by hand at seed 7', () => {
    expect(values(4)).toEqual({ due: 1_155_000, shares: 577_500 / 30, debs: 346_500 / 90, cash: 231_000, fall: 1_100_000 - 385_000 });
  });
});
