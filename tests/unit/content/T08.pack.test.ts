import { describe, expect, it } from 'vitest';
import { BOX, NEEDED, SAVED, pack } from '@/content/T/T08.pack';
import { templates } from '@/generators/T/T08';
import { packSuite } from './C01.suite';

describe('T08 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the lunch box works out by hand', () => {
    expect([SAVED, NEEDED]).toEqual([11, 18_000]);
    expect(NEEDED * (11 * 3 - (6 * 3 + 4))).toBe(BOX.tools);
    expect((NEEDED / BOX.yearly) * 12).toBeCloseTo(5.4, 9);
  });

  it('the figures of the questions hold', () => {
    expect([52 / 30, 90 / 52, 97 / 90, 98 / 97].map((x) => Math.round((x - 1) * 100))).toEqual([73, 73, 8, 1]);
    expect([540_000 / 45, 9000 * 45, 540_000 - 9000 * 45]).toEqual([12_000, 405_000, 135_000]);
  });
});
