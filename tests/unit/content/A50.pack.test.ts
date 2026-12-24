import { describe, expect, it } from 'vitest';
import { BANK, FUNDS, INCOME, PBT, SPENT, TAX, TOTAL, pack } from '@/content/A/A50.pack';
import { templates } from '@/generators/A/A50';
import { packSuite } from './C01.suite';

describe('A50 topic pack', () => {
  packSuite(pack, templates, 14);

  it('does not read a rule on interest into the First Schedule, and leaves the mixed audit case open', () => {
    const text = JSON.stringify([pack.lesson, pack.cards, pack.handwritten]);
    expect(text).toContain('It says nothing of interest on contributions');
    expect(text).not.toMatch(/no remuneration and no interest|Schedule gives none/);
    expect(text).toMatch(/One within and one above.*safe course/);
  });

  it('the worked example agrees with a hand working', () => {
    // 900 + 20; 450 + 140 + 60 + 12 + 38.
    expect([INCOME, SPENT, PBT, TAX]).toEqual([9_20_000, 7_00_000, 2_20_000, 66_000]);
    expect(FUNDS).toBe(5_00_000 + 1_54_000);
    expect(TOTAL).toBe(6_54_000 + 1_20_000 + 90_000 + 5000 + 66_000);
    // The figures typed into the printed statement.
    expect([TOTAL, BANK]).toEqual([9_35_000, 3_63_000]);
    expect(3_42_000 + 80_000 + 1_50_000 + 3_63_000).toBe(9_35_000);
  });
});
