import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A50';
import { deskSuite } from './desk.suite';

describe('the written questions of A50', () => {
  it('are numbered in order, for Paper 6', () => {
    expect(units.map((u) => u.id)).toEqual(['A50.d1', 'A50.d2', 'A50.d3']);
    expect(units.every((u) => u.paperId === 'P06')).toBe(true);
  });
  it('gives a whole exam question 14 marks, and a half one 7', () => expect(units.map((u) => u.marks)).toEqual([14, 14, 7]));
  // The first one has the two statements in the form that is filed.
  deskSuite(units, { theory: ['A50.d3'], noAccounts: ['A50.d1'] });

  // Worked by hand from the printed question of seed 7.
  const checkpoints = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('d1 agrees with a hand working', () => {
    // 1,060 + 90 + 20; 710 + 140 + 60 + 50 + 14 + 60 + 6.5; 129.5 less 30%; 300 + 300 + 75 + 90.65; 420 + 125 + 123.5 + 346.
    expect(checkpoints(1)).toEqual({ income: 11_70_000, spent: 10_40_500, after: 90_650, funds: 7_65_650, total: 10_14_500 });
  });
  it('d3 gives each duty in words that stand alone, as the points are drawn and shuffled', () => {
    for (let seed = 1; seed <= 60; seed++) expect(JSON.stringify(deskSheet(units[2]!, seed))).not.toMatch(/of those six months/);
  });
  it('d2 agrees with a hand working', () => {
    // 381 - 57 - 156; 168 x 0.7; 10 + 12 + 84 + 39.2 - 105; 15 + 23.52 - 5 - 20; 950 + 142.08 + 88.52.
    expect(checkpoints(2)).toEqual({ pbt: 1_68_000, pat: 1_17_600, first: 40_200, third: 13_520, funds: 11_80_600 });
  });
});
