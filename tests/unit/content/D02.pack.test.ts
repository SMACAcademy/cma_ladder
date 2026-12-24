import { describe, expect, it } from 'vitest';
import { falseFlags, flags, gain, hits, pack, share } from '@/content/D/D02.pack';
import { templates } from '@/generators/D/D02';
import { packSuite } from './C01.suite';

describe('D02 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the flags of the bank hold', () => {
    // 90 of 100 frauds; 2% of 19,900; 90 / 488; 90 x 12,000 - 488 x 400
    expect([hits, falseFlags, flags]).toEqual([90, 398, 488]);
    expect(share).toBeCloseTo(18.44, 2);
    expect(gain).toBe(10_80_000 - 1_95_200);
    // The stricter rule of the lesson check: 95 / (95 + 796).
    expect((95 / (95 + 19_900 * 0.04)) * 100).toBeCloseTo(10.66, 2);
  });
});
