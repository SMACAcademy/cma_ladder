import { describe, expect, it } from 'vitest';
import { ASSETS, NEED, OWED, TOTAL, pack } from '@/content/F/F23.pack';
import { templates } from '@/generators/F/F23';
import { packSuite } from './C01.suite';

describe('F23 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the estimate of the example adds up', () => {
    expect(NEED).toEqual({ material: 800_000, progress: 270_000, finished: 680_000, debtors: 1_080_000, cash: 100_000, creditors: 600_000, wages: 80_000, overheads: 120_000 });
    expect([ASSETS, OWED]).toEqual([2_930_000, 800_000]);
    expect(TOTAL).toBeCloseTo(2_343_000, 6);
    expect(2_130_000 / 0.9).toBeCloseTo(2_366_666.67, 1);
  });
});
