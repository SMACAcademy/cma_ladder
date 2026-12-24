import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A43';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A43.d${n}`)!;

describe('the written questions of A43', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A43.d1', 'A43.d2', 'A43.d3', 'A43.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  deskSuite(units, { theory: ['A43.d4'], noAccounts: ['A43.d2'] });


  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(unit(n), 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 36,950 - 10,500 - 7,000 - 4,250 - 3,500; 2,40,000 x (2/3 - 4/10); 3,50,000 + 16,000 + 7,800 + 32,000; 2,40,000 + 8,000 + 3,900 + 4,000.
    expect(checkpoints(1)).toEqual({ gain: 11_700, premium: 64_000, first: 4_05_800, second: 2_55_900, total: 9_60_200 });
  });
  it('d2 agrees with a hand working', () => {
    // (1,58,000 + 98,000 + 1,32,800) / 3; less 10% of 6,30,000; x 4; x 100/10; 2,66,400 / 6 x 3/5.
    expect(checkpoints(2)).toEqual({ avg: 1_29_600, extra: 66_600, goodwill: 2_66_400, cap: 6_66_000, first: 26_640 });
  });
  it('d3 agrees with a hand working', () => {
    // 46,000 - 24,000; (22,000 + 1,27,000 + 50,000) / 5; half; (1,74,800 - 39,800) x 2; 3,03,000 + 19,900 - 2,70,000.
    expect(checkpoints(3)).toEqual({ gain: 22_000, owed: 39_800, credit: 19_900, want: 2_70_000, current: 52_900 });
  });
});
