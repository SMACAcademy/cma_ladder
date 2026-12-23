import { describe, expect, it } from 'vitest';
import { kaveri, pack } from '@/content/C/C47.pack';
import { templates } from '@/generators/C/C47';
import { packSuite } from './C01.suite';

describe('C47 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 17% of 90 lakh = 15.3 lakh and 7% of 30 lakh = 2.1 lakh: 17.4 lakh, which is 14.5% of 120 lakh.
    expect(kaveri()).toEqual({ ke: 17, kd: 7, rate: 14.5, nopat: 21_00_000, capital: 1_20_00_000, charge: 17_40_000, eva: 3_60_000, interest: 3_00_000, net: 18_90_000 });
    // From net profit: 18.9 lakh less the shareholders' 15.3 lakh.
    expect(18_90_000 - 15_30_000).toBe(3_60_000);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['only **₹ 3,60,000** is value added', '14.5% of ₹ 1,20,00,000', 'net profit of ₹ 18,90,000', '= **₹ 1,20,000**']) expect(text).toContain(s);
    expect(60_000 + (12 * 1_00_000) / 20).toBe(1_20_000);
  });
});
