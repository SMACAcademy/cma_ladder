import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A67.pack';
import { templates } from '@/generators/A/A67';
import { packSuite } from './C01.suite';

describe('A67 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the scheme of the lesson holds by hand', () => {
    // 18,000 × 30 ÷ 3; 17,600 × 30 × 2 ÷ 3 = 3,52,000; 18,200 × 30 = 5,46,000.
    expect(P.years.map((y) => y.charge)).toEqual([180_000, 172_000, 194_000]);
    expect(P.used).toEqual({ bank: 1_020_000, outstanding: 510_000, capital: 170_000, premium: 1_360_000 });
    expect(P.expired).toBe(36_000);
    expect(P.used.outstanding + P.expired).toBe(546_000);
    // 12,000 + 7,200 + 5,400; 7,200 + 5,400; 5,400.
    expect(P.lots).toEqual([24_600, 12_600, 5400]);
    expect((171 * 100 * 30 * 2) / 3 - 180_000).toBe(162_000);
  });

  it('the questions of the pack hold by hand', () => {
    expect((5000 * 24 * 2) / 4 - (5400 * 24) / 4).toBe(27_600);
    expect(15_000 + 1500 * (80 + 25 - 10) - 37_500).toBe(120_000);
    expect(300 * 20 + (300 * 22) / 2 + (300 * 24) / 3).toBe(11_700);
    expect([(5000 - 400) * 30, 4400 * 30]).toEqual([138_000, 132_000]);
  });
});
