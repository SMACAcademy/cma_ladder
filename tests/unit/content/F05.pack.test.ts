import { describe, expect, it } from 'vitest';
import { ABOVE, CARRY, HURDLE, INVESTORS, SHORT_GAIN, pack } from '@/content/F/F05.pack';
import { templates } from '@/generators/F/F05';
import { packSuite } from './C01.suite';

describe('F05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the sharing of the gain holds', () => {
    expect([HURDLE, ABOVE, CARRY, INVESTORS]).toEqual([40, 70, 14, 196]);
    expect(INVESTORS + CARRY).toBe(210);
  });

  it('the short sale and its bad turn hold', () => {
    expect(SHORT_GAIN).toBe(55_000);
    expect(1000 * (500 - 700 - 5)).toBe(-205_000);
  });

  it('the figures of the questions hold', () => {
    expect(2 ** (1 / 3)).toBeCloseTo(1.26, 2);
    expect(2.5 ** (1 / 6)).toBeCloseTo(1.165, 3);
    expect(Math.min(320 * 0.025, 5)).toBe(5);
    expect(0.25 * (320 - 20)).toBe(75);
    expect(0.7 * 1.3).toBeCloseTo(0.91, 9);
  });
});
