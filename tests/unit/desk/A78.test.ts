import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A78';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A78', () => {
  it('are numbered in order', () => expect(units.map((u) => [u.id, u.marks])).toEqual([['A78.d1', 7], ['A78.d2', 14], ['A78.d3', 14], ['A78.d4', 7]]));
  deskSuite(units, { theory: ['A78.d4'], noAccounts: ['A78.d2', 'A78.d3'] });

  it('hold by hand for seed 1', () => {
    // Bills of 1,46,000 at 12% to 8 June, 73,000 at 12% to 17 June and 5,84,000 at 10% to 28 September.
    expect(values(deskSheet(units[0]!, 1))).toEqual({ b1: 48 * 69, b2: 24 * 78, b3: 160 * 181, closing: 34_144, income: 90_000 + 22_100 - 34_144 });
    expect(values(deskSheet(units[1]!, 1))).toEqual({ s13: 4780 + 2308 + 354 + 702 + 96, s14: 504 + 24 + 48 - 12, spent: 4322 + 2722, prov: 212 + 12 + 384, net: 1152, carried: 1152 + 160 - 288 - 58 });
    expect(values(deskSheet(units[2]!, 1))).toEqual({ stat: 1190, s2: 1110 + 220 + 200 + 320, demand: 3450, s5: 310 + 110 + 40 + 80, s9: 1040 + 4630 + 10_260 - 300, total: 28_500 });
  });
});
