import { describe, expect, it } from 'vitest';
import { CHAIN, EPS, PROOF, SLOW_EPS, VALUE, industryGrowth, pack } from '@/content/V/V17.pack';
import { templates } from '@/generators/V/V17';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V17 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the tractor maker agrees with a hand working', () => {
    expect(industryGrowth).toBe(9);
    expect((10_000 * 1.09 * 0.2 * 0.1 - 18) * 0.75).toBeCloseTo(150, 9);
    expect(EPS).toBeCloseTo(30, 9);
    expect(VALUE).toBeCloseTo(480, 9);
    expect(CHAIN.price / EPS).toBeCloseTo(14.4, 9);
    // 2% × 1.5 = 3%: sales 2,060, 9% = 185.4, less 18, less tax, over 5 crore shares.
    expect(SLOW_EPS).toBeCloseTo(25.11, 2);
    expect(480 / (((2000 * 0.1 - 18) * 0.75) / 5)).toBeCloseTo(17.6, 1);
  });

  it('cards and hand-written figures hold', () => {
    expect(PROOF.roe).toBeCloseTo(25.2, 9);
    expect(PROOF.growth).toBeCloseTo(8, 9);
    expect(340 - 52 * 0.7 + 28 * 0.7).toBeCloseTo(323.2, 9);
    expect(0.4 * 960 + 0.4 * 585 + 0.2 * 280).toBeCloseTo(674, 9);
    expect(((((797 * 1.13 ** 2) / 18 / 38) ** 0.5 - 1) * 100)).toBeCloseTo(22, 1);
    expect((0.04 * 360) / 120).toBeCloseTo(0.12, 9);
    const loss = (fall: number, fixed: number) => (fall * (50 + fixed)) / 50;
    expect(loss(0.02, 250)).toBeCloseTo(loss(0.06, 50), 9);
    expect((12 + 20 + 64 + 28 + 26) / 5).toBe(30);
    expect(390 / 66).toBeCloseTo(5.9, 1);
    expect(14 / 0.6).toBeCloseTo(23.3, 1);
    expect(1.12 / 1.2).toBeCloseTo(0.933, 3);
    expect(480 / 25).toBe(19.2);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
