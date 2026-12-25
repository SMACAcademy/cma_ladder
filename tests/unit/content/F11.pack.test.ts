import { describe, expect, it } from 'vitest';
import { FOUND, KNOWN, pack } from '@/content/F/F11.pack';
import { templates } from '@/generators/F/F11';
import { packSuite } from './C01.suite';

describe('F11 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the example balances and gives every known ratio back', () => {
    const D = FOUND;
    expect(D).toEqual({ owed: 400_000, stock: 400_000, cost: 2_400_000, sales: 3_200_000, debtors: 400_000, bank: 200_000, funds: 2_400_000, fixed: 1_800_000, capital: 1_600_000, kept: 800_000 });
    expect(D.capital + D.kept + D.owed).toBe(D.fixed + D.stock + D.debtors + D.bank);
    expect((D.debtors + D.bank) / D.owed).toBe(KNOWN.qr);
    expect((D.debtors * 12) / D.sales).toBe(KNOWN.months);
  });

  it('the figures of the text, cards and written questions hold', () => {
    expect([600_000 / (1.3 - 0.8), 1_200_000 * 0.3, 1_200_000 * 0.8]).toEqual([1_200_000, 360_000, 960_000]);
    expect((16 * 0.6) / 1.6).toBeCloseTo(6, 10);
    expect(Math.round(0.9 * (750_000 / (1.4 - 0.9)))).toBe(1_350_000);
    expect(Math.round((0.9 * 750_000) / 0.1)).toBe(6_750_000);
    expect(450_000 - 0.08 * 450_000).toBe(414_000);
    expect(4_000_000 - 1_600_000 - 700_000).toBe(1_700_000);
  });
});
