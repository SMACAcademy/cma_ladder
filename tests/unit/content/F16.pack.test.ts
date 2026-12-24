import { describe, expect, it } from 'vitest';
import { CASE, COSTS, pack } from '@/content/F/F16.pack';
import { templates } from '@/generators/F/F16';
import { packSuite } from './C01.suite';

describe('F16 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the paper company hold', () => {
    expect(COSTS.forEver).toBeCloseTo(7.447, 3);
    expect(COSTS.debt).toBeCloseTo(800 / 97, 9);
    expect(COSTS.at8).toBeCloseTo(7 * 4.623 + 63, 9);
    expect(COSTS.at9).toBeCloseTo(7 * 4.486 + 59.6, 9);
    expect(COSTS.yield).toBeCloseTo(8.31, 2);
    // The exact rate, by carrying the debt forward.
    const owed = Array.from({ length: 6 }).reduce<number>((o) => o * 1.0831 - 7, CASE.debt.net);
    expect(Math.abs(owed - 100)).toBeLessThan(0.3);
    expect(COSTS.pref).toBeCloseTo(1320 / 104, 9);
    expect(COSTS.equity).toBeCloseTo(14, 9);
    expect(COSTS.fresh).toBeCloseTo(14.25, 9);
    expect(COSTS.capm).toBeCloseTo(14.2, 9);
    expect(COSTS.retained).toBeCloseTo(10.976, 9);
  });

  it('names the realised yield, and works it with a dividend and a gain', () => {
    expect(JSON.stringify(pack.lesson)).toMatch(/Realised yield.*\(6 \+ 8\) ÷ 100 = 14%/);
    expect(((6 + 108 - 100) / 100) * 100).toBeCloseTo(14, 9);
  });

  it('the figures of the cards and questions hold', () => {
    expect(10 * 1.08 ** 3).toBeCloseTo(12.6, 2);
    expect((11 * 0.7) / 0.97).toBeCloseTo(7.94, 2);
    expect(200 / 24).toBeCloseTo(8.33, 2);
    expect(((7 + 2) / 97) * 100).toBeCloseTo(9.28, 2);
    expect(((10 + 2) * 0.7)).toBeCloseTo(8.4, 9);
  });
});
