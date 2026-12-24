import { describe, expect, it } from 'vitest';
import { CASE, asset, current, expense, liability, pack, taxable } from '@/content/A/A64.pack';
import { templates } from '@/generators/A/A64';
import { packSuite } from './C01.suite';

describe('A64 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the tax of Saveri Ltd, by the long way and by the quick test', () => {
    expect([taxable, current, liability, asset, expense]).toEqual([1_980_000, 594_000, 60_000, 24_000, 630_000]);
    expect(expense).toBe(((CASE.profit + CASE.fine) * CASE.rate) / 100);
  });
});
