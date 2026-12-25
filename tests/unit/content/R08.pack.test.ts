import { describe, expect, it } from 'vitest';
import { EACH, FACTORS, FIRST_NET, FIXED, FLOATING, FROM_BRICKS, GAIN, PAID_OUT, PREMIUM, SUM, TO_DAIRY, VALUE, pack } from '@/content/R/R08.pack';
import { templates } from '@/generators/R/R08';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const CR = 1e7;

describe('R08 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the two loans with a bank agree with a hand working', () => {
    expect([GAIN.fixedGap, GAIN.floatGap, GAIN.total, EACH].map((x) => Math.round(x * 100))).toEqual([160, 60, 100, 40]);
    expect(GAIN.firstTakesFixed).toBe(true);
    expect(TO_DAIRY).toBeCloseTo(8.3, 9);
    expect(FROM_BRICKS).toBeCloseTo(8.5, 9);
    // Each pays its lender and the bank, and gets the other side: margins over the reference rate, or fixed.
    expect(8.2 - 8.3).toBeCloseTo(0.3 - 0.4, 9);
    expect(0.9 + 8.5).toBeCloseTo(9.8 - 0.4, 9);
    expect(FIRST_NET).toBeCloseTo((SUM * 0.014 * 182) / 365, 4);
    expect(Math.round(FIRST_NET)).toBe(3490411);
  });

  it('the value two years later agrees with a hand working', () => {
    FACTORS.forEach((f, i) => expect(f).toBeCloseTo(1.07 ** -(i + 1), 4));
    expect(FIXED / CR).toBeCloseTo(4.25 * (0.9346 + 0.8734 + 0.8163) + 40.815, 9);
    expect(FLOATING / CR).toBeCloseTo(50.0011, 9);
    expect(VALUE / CR).toBeCloseTo(-1.967175, 9);
    expect(0.75 * 2.6243).toBeCloseTo(1.9682, 4);
    expect((1 - 0.8163) / 2.6243).toBeCloseTo(0.07, 4);
    expect([PREMIUM, PAID_OUT]).toEqual([30_00_000, 12 * CR]);
  });

  it('figures of checks and hand-written questions hold', () => {
    expect(1.6 - 0.5 - (9.2 - 8.6)).toBeCloseTo(0.5, 9);
    expect(0.8 - (8.9 - 8.4)).toBeCloseTo(0.3, 9);
    expect(3 * 0.2 - 10 * 0.7).toBeCloseTo(-6.4, 9);
    expect(2.4 / 0.6).toBeCloseTo(4, 9);
    expect(3 * 0.6).toBeCloseTo(1.8, 9);
    // The advice scenes: a premium that rises by a third, and a protected bond with a rest of 0.7%.
    expect(80 / 60).toBeCloseTo(1.33, 2);
    expect(9.6 - 1.9 - 7).toBeCloseTo(0.7, 9);
    expect(9 - 8.2).toBeCloseTo(0.8, 9);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
