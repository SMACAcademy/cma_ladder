import { describe, expect, it } from 'vitest';
import { MATCH, RATE, SURE, TWICE, pack } from '@/content/V/V07.pack';
import { templates } from '@/generators/V/V07';
import { packSuite } from './C01.suite';

describe('V07 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the lifts agree with a hand working', () => {
    expect(SURE).toBeCloseTo(9.5 * 0.943 + 8.5 * 0.89 + 7.5 * 0.84 - 20, 9);
    expect(RATE).toBeCloseTo(10 * (0.877 + 0.769 + 0.675) - 20, 9);
    expect(TWICE).toBeCloseTo(9.5 * 0.877 + 8.5 * 0.769 + 7.5 * 0.675 - 20, 9);
    expect(TWICE).toBeLessThan(0);
    expect(MATCH.map((x) => Math.round(100 * x) / 100)).toEqual([0.93, 0.86, 0.8, 0.75, 0.7, 0.65, 0.6, 0.56]);
    expect(0.675 / 0.84).toBeCloseTo(MATCH[2]!, 3);
  });

  it('hand-written figures hold', () => {
    expect(1.08 / 0.9 - 1).toBeCloseTo(0.2, 9);
    expect(100 * (1.08 / Math.sqrt(0.9) - 1)).toBeCloseTo(13.84, 2);
    expect(100 * (1.08 ** 2 / 0.9 - 1)).toBeCloseTo(29.6, 1);
    expect(6 + 0.6 * 8).toBeCloseTo(10.8, 9);
    expect(0.6 * 0.9 + 0.4 * 1.9).toBeCloseTo(1.3, 9);
  });
});
