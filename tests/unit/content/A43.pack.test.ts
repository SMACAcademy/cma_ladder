import { describe, expect, it } from 'vitest';
import { CAPITAL, GAIN, HIDDEN, LINE, NEW, PREMIUM, pack } from '@/content/A/A43.pack';
import { templates } from '@/generators/A/A43';
import { packSuite } from './C01.suite';

describe('A43 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    expect(NEW).toEqual([12, 8, 5]);
    expect(GAIN).toBe(30_000);
    expect(PREMIUM).toEqual([18_000, 12_000]);
    // 2,60,000 + 24,000 + 18,000 + 18,000 and 1,70,000 + 16,000 + 12,000 + 12,000.
    expect(CAPITAL).toEqual([3_20_000, 2_10_000]);
    // Whole capital 6,00,000: 12/25 and 8/25 of it.
    expect(LINE.wanted).toEqual([2_88_000, 1_92_000, 1_20_000]);
    expect(LINE.change).toEqual([-32_000, -18_000, 0]);
    expect(HIDDEN).toBe(1_00_000);
  });
});
