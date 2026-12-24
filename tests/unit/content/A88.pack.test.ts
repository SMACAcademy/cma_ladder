import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A88.pack';
import { templates } from '@/generators/A/A88';
import { packSuite } from './C01.suite';

describe('A88 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the example holds by hand', () => {
    // 1,50,000 + 2,00,000; 12,10,000 ÷ 1.21; 9,40,000 − 8,00,000 against 1,80,000.
    expect([P.warranty, P.lawsuit, P.insurance, P.onerous]).toEqual([350_000, 1_000_000, 400_000, 140_000]);
    expect(P.growth.map((y) => [y.interest, y.closing])).toEqual([[100_000, 1_100_000], [110_000, 1_210_000]]);
    expect([P.totalInd, P.totalAs]).toEqual([1_490_000, 1_700_000]);
  });

  it('the questions of the pack hold by hand', () => {
    expect(2000 * 0.06 * 300 + 2000 * 0.01 * 1400).toBe(64_000);
    expect(140 * 300).toBe(42_000);
    expect(140 * 850).toBe(119_000);
    expect(1_850_000 + 250_000 - 2_000_000).toBe(100_000);
    expect(1_850_000 + 250_000 + 120_000 - 2_000_000).toBe(220_000);
  });
});
