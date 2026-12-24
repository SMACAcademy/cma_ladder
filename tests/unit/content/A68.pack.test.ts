import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A68.pack';
import { templates } from '@/generators/A/A68';
import { packSuite } from './C01.suite';

describe('A68 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the buy-back of the lesson holds by hand', () => {
    // 2,00,000 ÷ 4; 40,00,000 ÷ 4 ÷ 25; (40,00,000 − 26,00,000) ÷ 35.
    expect(P.limits).toEqual({ byShares: 50_000, byResources: 40_000, byDebt: 40_000, most: 40_000 });
    expect([P.paid, P.nominal, P.premium, P.crr]).toEqual([1_000_000, 400_000, 600_000, 400_000]);
    expect(P.after).toEqual({ capital: 1_600_000, sp: 0, gr: 1_000_000 });
    expect(5_200_000 / (P.after.capital + P.after.sp + P.after.gr)).toBe(2);
    expect((4_000_000 - 4_500_000 / 2) / 35).toBe(50_000);
  });

  it('the questions of the pack hold by hand', () => {
    expect(((50 + 10 + 40) * 25) / 100).toBe(25);
    expect((6_000_000 - 30_000 * 40 - 300_000) * 2).toBe(9_000_000);
    expect(300_000 + 900_000 + 60_000 - 20_000 * 28).toBe(700_000);
  });
});
