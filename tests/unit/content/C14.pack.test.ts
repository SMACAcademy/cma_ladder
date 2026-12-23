import { describe, expect, it } from 'vitest';
import { YEAR, pack } from '@/content/C/C14.pack';
import { templates } from '@/generators/C/C14';
import { packSuite } from './C01.suite';

describe('C14 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 9,00,000 + 75,000 + 50,000 + 40,000 + 40,000 − 5,000 = 11,00,000, or ₹ 110 for each of 10,000 pans.
    // 11,00,000 + 50,000 + 1,20,000 + 30,000 = 13,00,000, or ₹ 130 a pan.
    expect(YEAR).toEqual({ depreciation: 75_000, idle: 25_000, knowhow: 50_000, pollution: 40_000, production: 11_00_000, selling: 1_20_000, interest: 30_000, sales: 13_00_000 });
  });
});
