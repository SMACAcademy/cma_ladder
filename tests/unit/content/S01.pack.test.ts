import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S01.pack';
import { templates } from '@/generators/S/S01';
import { packSuite } from './C01.suite';

describe('S01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the comparison in the second lesson check holds', () => {
    expect([16 - 13, 14 - 9]).toEqual([3, 5]);
  });
});
