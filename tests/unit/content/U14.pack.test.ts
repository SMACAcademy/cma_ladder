import { describe, expect, it } from 'vitest';
import { pack } from '@/content/U/U14.pack';
import { templates } from '@/generators/U/U14';
import { theoryPack } from './U01.suite';

describe('U14 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example adds up', () => {
    const expected = 60_00_000 * 0.1 * 0.5 + 40_00_000 * 0.1 * 0.5;
    expect(expected - 4_00_000).toBe((40_00_000 * 10 * 3) / 1200);
    expect(JSON.stringify(pack.lesson)).toContain(`Together ₹ ${expected.toLocaleString('en-IN')}.`);
  });
});
