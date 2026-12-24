import { describe, expect, it } from 'vitest';
import { EX, SHEET, depreciation, flow, issued, pack, pbt, plantPaid, taxPaid } from '@/content/A/A77.pack';
import { templates } from '@/generators/A/A77';
import { packSuite } from './C01.suite';

describe('A77 topic pack', () => {
  packSuite(pack, templates, 15);

  it('both balance sheets of the example balance, and the statement ends at the bank balance', () => {
    const sum = (rows: readonly (readonly [string, number, number])[], c: 1 | 2) => rows.reduce((s, r) => s + r[c], 0);
    expect([sum(SHEET.liabilities, 1), sum(SHEET.assets, 1)]).toEqual([632, 632]);
    expect([sum(SHEET.liabilities, 2), sum(SHEET.assets, 2)]).toEqual([742, 742]);
    // 36 + 20 + 24 + 30; 30 + 35; 150 − 20 − 10; 80 − 30 − 20; 18 + 30 − 22.
    expect([pbt, depreciation, plantPaid, issued, taxPaid]).toEqual([110, 65, 120, 30, 26]);
    expect(flow.closing).toBe(66);
    expect(flow.net).toBe(66 - 52);
    // General Reserve: 70 + 20 − 30 = 60.
    expect(70 + EX.toReserve - EX.bonus).toBe(60);
  });
});
