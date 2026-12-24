import { describe, expect, it } from 'vitest';
import { averages, CLEANED, pack, TYPED } from '@/content/D/D04.pack';
import { templates } from '@/generators/D/D04';
import { packSuite } from './C01.suite';

describe('D04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the averages of the eight bills hold', () => {
    expect([TYPED.length, CLEANED.length]).toEqual([8, 7]);
    expect(averages.typed * 8).toBeCloseTo(4200 + 3900 + 4100 + 4100 + 41_000 + 4400 + 4.3 + 3800, 6);
    // 28,800 / 7 = 4,114.29
    expect(averages.cleaned).toBe(4114);
  });
});
