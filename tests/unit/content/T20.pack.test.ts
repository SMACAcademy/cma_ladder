import { describe, expect, it } from 'vitest';
import { AS_LOT, BAGS, CARDS, ONE_BY_ONE, TAKT, pack } from '@/content/T/T20.pack';
import { templates } from '@/generators/T/T20';
import { packSuite } from './C01.suite';

describe('T20 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the bag works comes out by hand', () => {
    expect([TAKT, CARDS, AS_LOT, ONE_BY_ONE]).toEqual([54, 6, 40, 13]);
    expect(CARDS * BAGS.box).toBe(300);
    // One hour for a round: three boxes.
    expect((BAGS.perHour * 1 * 1.25) / BAGS.box).toBe(3);
  });

  it('the figures of the questions hold', () => {
    expect([(450 * 60) / 60, 500 - 450]).toEqual([450, 50]);
    expect([60 - 42, Math.round(600 / 18) / 10, Math.round(600 / 42) / 10]).toEqual([18, 3.3, 1.4]);
    expect([14 - 5 - 6, 14 - 5 - 1]).toEqual([3, 8]);
    expect(8000 / 500).toBe(16);
  });
});
