import { describe, expect, it } from 'vitest';
import { pack } from '@/content/U/U16.pack';
import { templates } from '@/generators/U/U16';
import { theoryPack } from './U01.suite';

describe('U16 topic pack', () => {
  theoryPack(pack, templates);

  it('the worked example explains the whole difference', () => {
    expect(5_00_000 - 3_90_000).toBe(40_000 + 30_000 + 25_000 + 15_000);
    expect(JSON.stringify(pack.lesson)).toContain(`**₹ ${(5_00_000 - 25_000 - 15_000).toLocaleString('en-IN')}**`);
  });
});
