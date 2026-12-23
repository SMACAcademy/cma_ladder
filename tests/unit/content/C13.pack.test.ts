import { describe, expect, it } from 'vitest';
import { LOT, pack } from '@/content/C/C13.pack';
import { templates } from '@/generators/C/C13';
import { packSuite } from './C01.suite';

describe('C13 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // 1,76,000 + 90,000 + 40,000 + 8,000 × 12 = 4,02,000, or ₹ 50.25 for each of 8,000 boxes.
    expect(LOT).toEqual({ material: 1_76_000, absorbed: 96_000, left: 24_000, total: 4_02_000 });
    expect(LOT.total / 8000).toBe(50.25);
  });
});
