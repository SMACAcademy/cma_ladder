import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A44';
import { deskSuite } from './desk.suite';

const unit = (n: number) => units.find((u) => u.id === `A44.d${n}`)!;

describe('the written questions of A44', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A44.d1', 'A44.d2', 'A44.d3', 'A44.d4']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  deskSuite(units, { theory: ['A44.d4'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(unit(n), 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 35,350 + 1,000 - 11,500 - 3,000 - 3,250; 1,80,000 + 10,000 + 6,200 + 75,000; 2,80,000 + 15,000 + 9,300 - 2,25,000 x (3/5 - 1/2).
    expect(checkpoints(1)).toEqual({ gain: 18_600, due: 2_71_200, first: 2_81_800, second: 1_05_600, total: 6_87_600 });
  });
  it('d2 agrees with a hand working', () => {
    // 1,35,000 x 2 x 4/8; 3,24,000 + (80,000 - 32,000) / 2 + 1,35,000; 1,28,000 + 46,080; 1,28,000 x 1.12; 1,65,600 x 4,83,000 / 18,40,000.
    expect(checkpoints(2)).toEqual({ goodwill: 1_35_000, due: 4_83_000, first: 1_74_080, last: 1_43_360, claim: 43_470 });
  });
  it('d3 agrees with a hand working', () => {
    // 2,30,000 / 2; 1,50,000 + 35,000 + 1,15,000; 3,30,000 - 1,96,000; 1,16,000 - (67,000 + 21,000 - 46,000); the rest.
    expect(checkpoints(3)).toEqual({ share: 1_15_000, due: 3_00_000, missing: 1_34_000, first: 74_000, second: 60_000 });
  });
});
