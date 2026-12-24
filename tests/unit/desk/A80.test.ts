import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A80';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A80', () => {
  it('are numbered in order', () => expect(units.map((u) => [u.id, u.marks])).toEqual([['A80.d1', 7], ['A80.d2', 7], ['A80.d3', 14], ['A80.d4', 7], ['A80.d5', 7]]));
  deskSuite(units, { theory: ['A80.d5'], noAccounts: ['A80.d3', 'A80.d4'] });

  it('hold by hand for seed 1', () => {
    // 150 kW at 80% use 2,880 units a day. 105 days at ₹ 7.
    expect(values(deskSheet(units[0]!, 1))).toEqual({ deposit: 2_116_800, i1: 56_448, i2: 148_176, owed: 2_264_976 });
    // ₹ 1,000 of 2,500 lakh came from others. One and a half of 25 years are gone.
    expect(values(deskSheet(units[1]!, 1))).toEqual({ dep: 2500 / 25, out: 1000 / 25, left: 1000 - 60, book: 2500 - 150, net: 60 });
    expect(values(deskSheet(units[2]!, 1))).toEqual({ dep: 520, roe: 486, int: 459, wc: 95, fixed: 486 + 459 + 520 + 95 + 480 });
    expect(values(deskSheet(units[3]!, 1))).toEqual({ profit: 780 - 240 + 12 - 37 - 46, reserves: 320 + 168 + 469, ncl: 1760, cl: 160 + 220 + 37, total: 4220 + 240 + 414 + 120 });
  });
});
