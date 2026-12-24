import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A81';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A81', () => {
  it('are numbered in order', () => expect(units.map((u) => [u.id, u.marks])).toEqual([['A81.d1', 7], ['A81.d2', 7], ['A81.d3', 14], ['A81.d4', 7], ['A81.d5', 7]]));
  deskSuite(units, { theory: ['A81.d4'], noAccounts: ['A81.d1', 'A81.d3'] });

  it('hold by hand for seed 1', () => {
    expect(values(deskSheet(units[0]!, 1))).toEqual({ net: 1180 + 176 - 362, earned: 497 + 532, claims: 364 + 48 - 72 + 8 + 90 - 62, com: 90 + 20 - 14, profit: 1029 + 46 - 376 - 96 - 102 });
    // Old claims of 72,000 settled for 69,000; 15% of 7,75,000 due from reinsurers.
    expect(values(deskSheet(units[1]!, 1))).toEqual({ paid: 844_000, rec: 116_250, close: 148_000, incurred: 775_000 * 0.85 + 7500 + 148_000 - 3000, total: 999_500 });
    expect(values(deskSheet(units[2]!, 1))).toEqual({ fe: 670 + 560, fp: 1318 - 850, mp: 686 - 436, pbt: 718 + 114 + 20 - 8, pat: 633, carried: 633 + 88 - 78 });
    // Marine 136 + 80 − 22 in full; half of 656 + 72 − 32 and of 254 + 74 − 80. Opening reserves 172, 340 and 131.
    expect(values(deskSheet(units[4]!, 1))).toEqual({ marine: 194, fire: 348, misc: 124, all: 666, charged: 22 + 8 - 7 });
  });

  it('charge a reserve that rises and set free one that falls, in every seed', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const journal = deskSheet(units[4]!, seed).answer[1]!.tables![0]!.rows.map((r) => r[0]!);
      expect(journal.filter((r) => r.startsWith('31 March 2026: Reserve for Unexpired Risk A/c Dr.')).length, `seed ${seed}`).toBe(1);
      expect(journal.filter((r) => r === 'To Reserve for Unexpired Risk A/c').length, `seed ${seed}`).toBe(2);
    }
  });
});
