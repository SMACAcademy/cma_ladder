import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A79';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A79', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A79.d1', 'A79.d2', 'A79.d3', 'A79.d4']));
  deskSuite(units, { theory: ['A79.d4'], noAccounts: ['A79.d1', 'A79.d3'] });

  it('hold by hand for seed 1', () => {
    // 36,000 at 0.40%; 700, 180, 340, 200, 100 and 30 by class; export credit 400, security 160, cover 60%, 9 months.
    expect(values(deskSheet(units[0]!, 1))).toEqual({ std: 144, bad: 105 + 45 + 85 + 80 + 100 + 30, exp: 96 + 40, total: 725, charge: 725 - 440 });
    // Loan 2,20,000 and interest 29,000, paid at 80 paise.
    expect(values(deskSheet(units[1]!, 1))).toEqual({ debt: 249_000, cash: 199_200, earned: 23_200, lost: 5800, bad: 44_000 });
    // Weighted 400 + 3,700 + 19,800 + 8,500, then 4,200 and half of 3,600. General provisions 540, of which 480 count.
    expect(values(deskSheet(units[2]!, 1))).toEqual({ onW: 32_400, rwa: 38_400, tier1: 3630, tier2: 570 + 480, spare: 4680 - 3456 });
  });
});
