import { describe, expect, it } from 'vitest';
import { AFTER, AVERAGES, BLIND, GUIDED, PAY, STAY_SMALL, SURE, pack } from '@/content/K/K20.pack';
import { templates } from '@/generators/K/K20';
import { packSuite } from './C01.suite';

describe('K20 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the ferry agrees with a hand working', () => {
    expect(PAY).toEqual([[50, -10], [40, 2]]);
    expect(AVERAGES).toEqual([20, 21]);
    expect(STAY_SMALL).toBe(13.5);
    expect(BLIND).toBe(21);
    expect(SURE).toBe(26);
    expect(GUIDED).toBeCloseTo(0.4 * 50 - 0.15 * 10 + 0.1 * 40 + 0.35 * 2, 9);
    expect(GUIDED - BLIND).toBeCloseTo(2.2, 9);
    expect((GUIDED - BLIND) / (SURE - BLIND)).toBeCloseTo(0.44, 9);
    expect(0.4 * 40 + 0.15 * 2).toBeCloseTo(16.3, 9);
    // Large boat after a favourable report, small one after an unfavourable one.
    expect(AFTER.map((r) => r.best)).toEqual([0, 1]);
  });

  it('hand-written figures hold', () => {
    expect(0.6 * 50 - 5 - (0.6 * 50 - 0.4 * 30)).toBeCloseTo(7, 9);
    expect((9 + 6) / 2 - Math.max((9 + 3) / 2, (4 + 6) / 2)).toBe(1.5);
    expect(0.6 * 36 + 0.4 * 6 - 20).toBeCloseTo(4, 9);
    expect(0.6 * 36 + 0.4 * 11 - 21.5).toBeCloseTo(4.5, 9);
    expect(0.4 * 18 - 0.1 * 12 - 0.5 * 2).toBeCloseTo(5, 9);
  });
});
