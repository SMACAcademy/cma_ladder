import { describe, expect, it } from 'vitest';
import { beforePrior, final, newCharge, oldCharge, pack, stockEffect } from '@/content/A/A59.pack';
import { templates } from '@/generators/A/A59';
import { packSuite } from './C01.suite';

describe('A59 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the profit of Devagiri Ltd', () => {
    expect([stockEffect, oldCharge, newCharge, beforePrior, final]).toEqual([50_000, 100_000, 150_000, 3_100_000, 3_060_000]);
  });
});
