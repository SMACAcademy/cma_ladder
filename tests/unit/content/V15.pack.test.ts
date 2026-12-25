import { describe, expect, it } from 'vitest';
import { A9, ASKS, CASH, CHECKED, GAIN, HIGH, LAST, LAST_O, LOW, RENT, RENTS, SHIELD, SHIELD_O, pack } from '@/content/V/V15.pack';
import { templates } from '@/generators/V/V15';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const level = (pct: number, y: number) => (1 - (1 + pct / 100) ** -y) / (pct / 100);

describe('V15 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the press hall agrees with a hand working', () => {
    expect(A9).toBe(3.2397);
    expect([CASH, RENTS, SHIELD, LAST]).toEqual([55_00_000, 42_03_511, 8_09_925, 4_25_040]);
    expect(GAIN).toBe(61_524);
    expect(Math.abs(CASH - CHECKED - GAIN)).toBeLessThan(200);
    expect(HIGH).toBe(Math.round((55_00_000 - 8_09_925 - 4_25_040) / 3.2397 / 0.75));
    expect([SHIELD_O, LAST_O]).toEqual([9_93_630, 10_29_000]);
    expect(LOW).toBe(Math.round((60_00_000 - 9_93_630 - 10_29_000) / 3.3121 / 0.7));
    expect(LOW).toBeLessThan(RENT);
    expect(RENT).toBeLessThan(HIGH);
    // With the same value at the end for both, there would be no room.
    expect((60_00_000 - 9_93_630 - 8_00_000 * 0.7 * 0.735) / 3.3121 / 0.7).toBeGreaterThan(HIGH);
    expect(ASKS).toEqual([95.28, 98.13, 101.08]);
  });

  it('checks, cards and hand-written figures hold', () => {
    expect(5_00_000 - 5_00_000 * 0.25 * 3.2397).toBeCloseTo(95_037.5, 1);
    expect((36_000 / 0.9) * 92.5).toBeCloseTo(37_00_000, 4);
    expect(39_600 * 92.5).toBe(36_63_000);
    expect([level(1, 48), level(1.25, 48), level(1.5, 48)]).toEqual([expect.closeTo(37.974, 3), expect.closeTo(35.9315, 3), expect.closeTo(34.0426, 3)]);
    expect(1000 / 28).toBeGreaterThan(level(1.5, 48));
    expect(1000 / 28).toBeLessThan(level(1.25, 48));
    expect((28 * 48 - 1000) / 48 / 10).toBeCloseTo(0.72, 2);
    expect(10_00_000 / 3.1699 / 0.7).toBeCloseTo(4_50_667, -1);
    expect((10_00_000 - 2_50_000 * 0.3 * 3.1699) / 3.1699 / 0.7).toBeCloseTo(3_43_524, -1);
    expect(10_00_000 / 3.1699).toBeCloseTo(3_15_467, 0);
    expect([20 * 0.9091, 10 * 2.4869, 5 * 4.8684]).toEqual([expect.closeTo(18.2, 1), expect.closeTo(24.9, 1), expect.closeTo(24.3, 1)]);
    expect((1.11 / 1.06 - 1) * 100).toBeCloseTo(4.72, 2);
    expect((1.06 * 1.03 - 1) * 100).toBeCloseTo(9.18, 2);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
