import { describe, expect, it } from 'vitest';
import { ENDS, GROWTH, HELD_ENDS, HELD_SPREAD, SPREAD, WITH, WITHOUT, pack } from '@/content/V/V09.pack';
import { templates } from '@/generators/V/V09';
import { packSuite } from './C01.suite';

describe('V09 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the tents agree with a hand working', () => {
    const good = 30 * 0.909 + 34 * 0.826;
    expect(16 * 0.826).toBeCloseTo(13.216, 9);
    expect(WITH).toBeCloseTo(0.6 * good + 0.4 * 28 * 0.909 - 43, 6);
    expect(WITH).toBeCloseTo(0.3932, 6);
    expect(WITHOUT).toBeCloseTo(-0.8652, 6);
    expect(ENDS.map((e) => e.p)).toEqual([0.48, 0.12, 0.4]);
    expect(ENDS.map((e) => Math.round(e.x * 10) / 10)).toEqual([17.3, -7.5, -17.5]);
    expect(HELD_ENDS.map((e) => Math.round(e.x * 10) / 10)).toEqual([17.3, -7.5, -0.9, -25.6]);
    expect(SPREAD).toBeLessThan(HELD_SPREAD);
    expect(GROWTH).toBeCloseTo(21.6 * 0.826 - 13.635, 6);
  });

  it('hand-written figures hold', () => {
    expect(14 * (0.909 + 0.826)).toBeCloseTo(24.29, 9);
    expect(27 / 48).toBeCloseTo(0.5625, 9);
    expect((36 - 14) / 2 - (40 - 30) / 2).toBe(6);
  });
});
