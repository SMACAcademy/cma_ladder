import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P10/A82';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';

const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));

describe('the written questions of A82', () => {
  it('are numbered in order', () => expect(units.map((u) => [u.id, u.marks])).toEqual([['A82.d1', 7], ['A82.d2', 7], ['A82.d3', 14], ['A82.d4', 7]]));
  deskSuite(units, { theory: ['A82.d4'], noAccounts: ['A82.d1', 'A82.d2', 'A82.d3'] });


  it('hold by hand for seed 1', () => {
    // 77,00,000 + 2,30,000 − 11,500 + 90,000 − 1,42,000 + 28,400 − 28,000
    expect(values(deskSheet(units[0]!, 1))).toEqual({ comm: 11_500, rec: 28_400, own: 113_600, right: 7_866_900 });
    expect(values(deskSheet(units[1]!, 1))).toEqual({ shown: 14_005 - 12_500, surplus: 1610, poly: 1550 - 155, due: 1395 - 105, sh: 155, rate: 1290 / 30 });
    // Fund: 7,060 + 2,190 + 230 + 450 − 1,380 − 120 − 242
    expect(values(deskSheet(units[2]!, 1))).toEqual({ premium: 2120 + 50 + 20, benefits: 1140 + 80 + 110 + 20 + 30, fund: 8188, reserves: 340 + 51, total: 940 + 7278 + 600 + 243 + 390 - 232 });
    // The Balance Sheet in the order of form A-BS, with current liabilities taken off current assets.
    const sheet = deskSheet(units[2]!, 1).answer[3]!.tables![0]!.rows;
    expect(sheet.find((r) => r[0] === 'Net current assets (A − B)')![2]).toBe('158');
    expect(sheet.filter((r) => r[0] === '**Total**').map((r) => r[2])).toEqual(['**9,219**', '**9,219**']);
  });
});
