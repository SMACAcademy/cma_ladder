import { describe, expect, it } from 'vitest';
import { pack } from '@/content/U/U15.pack';
import { templates } from '@/generators/U/U15';
import { theoryPack } from './U01.suite';

describe('U15 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    const back = 32_00_000 - 4_00_000 + 0.75 * 6_00_000;
    const text = JSON.stringify(pack.lesson);
    expect(back).toBe(32_50_000);
    expect(text).toContain('**₹ 32,50,000**');
    expect(back - 200 * (1_500 - (1_400 - 100))).toBe(32_10_000);
    expect(text).toContain('**₹ 32,10,000**');
  });
});
