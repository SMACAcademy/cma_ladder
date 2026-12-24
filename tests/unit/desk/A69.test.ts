import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A69';
import { deskSuite } from './desk.suite';

describe('the written questions of A69', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A69.d1', 'A69.d2', 'A69.d3', 'A69.d4']));
  deskSuite(units, { theory: ['A69.d4'], noAccounts: ['A69.d1', 'A69.d2'] });

  const values = (n: number) => Object.fromEntries(deskSheet(units[n - 1]!, 7).checkpoints.map((c) => [c.id, c.value]));

  it('redemption and Balance Sheet: worked by hand at seed 7', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 14, 7]);
    expect(values(1)).toEqual({ paid: 1_272_000, crr: 1_200_000 - 710_000, sp: 4000 + 355_000 - 72_000, pl: 275_000 + 10_000 - 170_000, bank: 104_000, total: 2_138_000 + 175_000 + 156_000 + 104_000 });
  });

  it('the least new issue: worked by hand at seed 7', () => {
    // 11N = 9,50,000 + 95,000 − 8,000 − 8,28,000.
    expect(values(2)).toEqual({ a: 209_000 / 11, sp: 27_000, short: 68_000, crr: 760_000, b: 21_700 });
  });

  it('unpaid calls and missing holders: worked by hand at seed 7', () => {
    expect(values(3)).toEqual({ face: 920_000, crr: 430_000, paid: 9150 * 108, open: 5400, left: 430_000 - 348_750 });
  });
});
