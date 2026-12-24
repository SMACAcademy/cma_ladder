import { describe, expect, it } from 'vitest';
import { AFTER, COACH, ENDED, FRESH, INDEX_80, LAST, LINES, OFFER, ORDER, pack, total } from '@/content/N/N13.pack';
import { templates } from '@/generators/N/N13';
import { afterBreak, apart, rateBetween, untilPlateau } from '@/engine/costing/learningPlans';
import { packSuite } from './C01.suite';

describe('N13 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the seven coaches of the worked example, against the unrounded curve', () => {
    const { first, rate, made, more, end, level } = COACH;
    const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.006 * b);
    expect([total(5), total(8), total(12)]).toEqual([5960, 8192, 10_776]);
    near(ORDER, afterBreak(first, made, more, rate));
    near(ENDED, untilPlateau({ first, rate, made, more, end }));
    near(AFTER, afterBreak(first, level, more, rate));
    near(FRESH, apart(first, rate, [{ made: 0, more }]));
    expect([ORDER, LAST, ENDED, AFTER, FRESH]).toEqual([4816, 716, 5096, 5674, 7476]);
    expect(INDEX_80).toBe(-0.322);
    expect(rateBetween(1, first, 5, 5960 / 5)).toBeCloseTo(80, 1);
  });

  it('the drawing keeps the single coach below the average', () => {
    LINES.average.forEach(([x, y], i) => {
      expect(LINES.single[i]![0]).toBe(x);
      if (i > 0) expect(LINES.single[i]![1]).toBeGreaterThan(y);
    });
  });

  it('the hand-written questions are right', () => {
    expect((400 + 300) / 2 / 400).toBe(0.875);
    expect(rateBetween(10, 100, 40, 64)).toBeCloseTo(80, 9);
    expect([(2560 + 2240) / 80, 2240 / 40, 64 * 0.8]).toEqual([60, 56, 51.2]);
    // The last 40 pumps took longer than numbers 11 to 40: no slower learning, but a setback.
    expect((2560 - 1000) / 30).toBe(52);
    expect(0.678 * 50).toBeCloseTo(33.9, 9);
    expect([afterBreak(10_000, 0, 4, 80), afterBreak(10_000, 4, 4, 80)].map(Math.round)).toEqual([25_600, 15_360]);
    expect([(5000 - 2000) * 200, (5000 - 1800) * 200, (2000 - 1800) * 200]).toEqual([600_000, 640_000, 40_000]);
    // Lesson checks: averages of five and of eight, and a new start.
    expect(ORDER * COACH.hour).toBeLessThan(OFFER);
    expect([3 * 1192, 3 * 1024, total(3), total(8) - total(5), 7 * 1192 * 300, ORDER * 300]).toEqual([3576, 3072, 4212, 2232, 2_503_200, 1_444_800]);
  });
});
