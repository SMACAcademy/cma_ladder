import { describe, expect, it } from 'vitest';
import { clean, each, pack, SHOPS } from '@/content/D/D01.pack';
import { templates } from '@/generators/D/D01';
import { packSuite } from './C01.suite';

describe('D01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the three shops hold', () => {
    expect(clean).toEqual([4_40_000, 3_84_000, 2_40_000]);
    expect(each).toEqual([400, 240, 480]);
    expect(SHOPS.reduce((s, x) => s + x.visitors, 0)).toBe(3200);
  });
});
