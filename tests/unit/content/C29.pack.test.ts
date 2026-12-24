import { describe, expect, it } from 'vitest';
import { EXTRA, FULL, GAIN, pack } from '@/content/C/C29.pack';
import { templates } from '@/generators/C/C29';
import { packSuite } from './C01.suite';

describe('C29 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the order of cakes holds', () => {
    // 110 + 40 + 20 + 60 = 230; without the fixed 60, 170; (200 - 170) x 1,000 = 30,000; 230 - 200 = 30 a cake.
    expect([FULL, EXTRA, GAIN]).toEqual([230, 170, 30_000]);
  });
});
