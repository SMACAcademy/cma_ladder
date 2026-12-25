import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { CHILLERS, FIGURES as F, pack } from '@/content/F/F21.pack';
import { templates } from '@/generators/F/F21';
import { packSuite } from './C01.suite';

/** Value today of ₹ 1 a year for n years. */
const annuity = (years: number, pct: number) => (1 - (1 + pct / 100) ** -years) / (pct / 100);

describe('F21 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the chillers hold', () => {
    const { small, large } = CHILLERS;
    expect(F.npvSmall).toBeCloseTo(26_800, 6);
    expect(F.npvLarge).toBeCloseTo(32_850, 6);
    expect(small.cash * annuity(4, F.irrSmall)).toBeCloseTo(small.cost, 2);
    expect(large.cash * annuity(4, F.irrLarge)).toBeCloseTo(large.cost, 2);
    expect(65_000 * annuity(4, F.crossover)).toBeCloseTo(200_000, 2);
    expect([F.irrSmall, F.irrLarge, F.crossover].map((x) => toDecimals(x, 1))).toEqual(['21.9', '15.0', '11.4']);
    for (const [k, x, y] of F.profile) {
      expect(x).toBe(Math.round(40_000 * annuity(4, k) - 100_000));
      expect(y).toBe(Math.round(105_000 * annuity(4, k) - 300_000));
      expect(y > x).toBe(k < F.crossover);
    }
    expect(annuity(4, 14)).toBeCloseTo(2.914, 3);
    expect(105_000 * 2.914 - 300_000).toBeCloseTo(5970, 6);
    expect(40_000 * 2.914 - 100_000).toBeCloseTo(16_560, 6);
  });

  it('the figures of the two lives and of the written questions hold', () => {
    expect([F.yearlyM, F.yearlyN]).toEqual([Math.round(90_000 / 2.487), Math.round(150_000 / 4.355)]);
    expect(F.yearlyM).toBeGreaterThan(F.yearlyN);
    expect(F.chainM).toBeCloseTo(157_590, 4);
    expect(150 / 1.1 - 100).toBeCloseTo(36.36, 2);
    expect(1200 / 1.1 - 1000).toBeCloseTo(90.91, 2);
    expect(annuity(2, 12)).toBeCloseTo(1.69, 3);
    expect(annuity(4, 12)).toBeCloseTo(3.037, 3);
    expect([60_000 / 1.69, 100_000 / 3.037].map(Math.round)).toEqual([35_503, 32_927]);
    expect(Math.round(100_000 / 3.037) - Math.round(60_000 / 3.037)).toBe(13_171);
  });

  it('the figures printed in the word questions hold', () => {
    expect([300_000 / 3.037, 420_000 / 4.968].map(Math.round)).toEqual([98_782, 84_541]);
    expect(annuity(8, 12)).toBeCloseTo(4.968, 3);
    expect(420_000 * 4.968).toBeCloseTo(2_086_560, 4);
    // The State’s loan: tax saved grows with the interest, from 6% to 10%.
    expect(-40_000 + 55_000 + 18_000).toBe(33_000);
    expect((18_000 * 10) / 6).toBeCloseTo(30_000, 6);
  });
});
