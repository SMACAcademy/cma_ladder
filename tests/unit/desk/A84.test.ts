import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A84';
import { deskSuite } from './desk.suite';

describe('the written questions of A84', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A84.d1', 'A84.d2', 'A84.d3', 'A84.d4']));
  deskSuite(units, { theory: ['A84.d4'], noAccounts: ['A84.d1', 'A84.d2', 'A84.d3'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('stock in a year of low output is right by hand', () => {
    // 13,32,000 + 4,68,000 + 2,40,000 over 12,000 is 170; 5,25,000 over 15,000 is 35. Damaged: 194 − 12 − 9.
    expect(values(1)).toEqual({ unit: 205, idle: 105_000, good: 260_350, damaged: 91_690, stock: 352_040, down: 16_960 });
  });

  it('a mixed stock is right by hand', () => {
    // 500 × 285 + 1,400 × 330; 2,100 × 47; 1,85,000 − 60,000 − 9,250; cost 10,81,400.
    expect(values(2)).toEqual({ goods: 604_500, material: 98_700, wip: 115_750, total: 978_950, profit: 2_817_550 });
  });

  it('both cost formulas are right by hand', () => {
    // Sold 800: 400 × 185 + 400 × 199 = 1,53,600, or 800 × 231 = 1,84,800.
    expect(values(3)).toEqual({ c2: 275, fifo: 354_600, average: 231, wavg: 323_400, p1: 280_000 - 153_600, p2: 280_000 - 184_800 });
  });
});
