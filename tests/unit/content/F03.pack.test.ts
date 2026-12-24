import { describe, expect, it } from 'vitest';
import { CASE, FIGURES as F, PAIR, pack } from '@/content/F/F03.pack';
import { templates } from '@/generators/F/F03';
import { packSuite } from './C01.suite';

describe('F03 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the worked example hold', () => {
    expect([F.es, F.et]).toEqual([12, 10]);
    expect(F.vs).toBeCloseTo(0.6 * 324, 9);
    expect(F.vt).toBeCloseTo(0.6 * 36, 9);
    expect(F.cov).toBeCloseTo(-64.8, 9);
    expect(F.r).toBeCloseTo(-1, 9);
    expect(F.w).toBeCloseTo(0.25, 9);
    for (const i of [0, 1, 2]) expect(0.25 * CASE.solar[i]! + 0.75 * CASE.tea[i]!).toBeCloseTo(10.5, 9);
  });

  it('the second pair: one seventh in the riskier security', () => {
    expect(F.pw).toBeCloseTo(1 / 7, 9);
    expect(F.least).toBeLessThan(Math.min(PAIR.a, PAIR.b));
    expect(F.least ** 2).toBeCloseTo((400 + 36 * 100 + 12 * 40) / 49, 9);
    expect(F.half ** 2).toBeCloseTo(145, 9);
  });

  it('the figures of the questions and cards hold', () => {
    expect(F.need).toBeCloseTo(15.8, 9);
    expect(F.extra).toBeCloseTo(1.2, 9);
    expect([(0.2 * 30) / 15, (0.8 * 18) / 15]).toEqual([0.4, expect.closeTo(0.96, 9)]);
    expect((400 - 160) / (100 + 400 - 320)).toBeCloseTo(4 / 3, 9);
    expect((0.5 * 24) / 10).toBeCloseTo(1.2, 9);
    expect(0.36 * 361).toBeCloseTo(130, 0);
  });
});
