import { describe, expect, it } from 'vitest';
import { ADVANCE, AO, AU, COVER, F15, HIDDEN, HIGH, LOW, OWNING, PLANS, PRICE, pack } from '@/content/V/V14.pack';
import { templates } from '@/generators/V/V14';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const level = (pct: number, y: number) => (1 - (1 + pct / 100) ** -y) / (pct / 100);

describe('V14 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the bottling line agrees with a hand working', () => {
    expect([AU, AO]).toEqual([3.0373, 3.2397]);
    expect([OWNING, HIGH, COVER, LOW]).toEqual([8_10_169, 3_55_653, 6_76_030, 3_47_784]);
    expect(HIDDEN).toBeGreaterThan(14.9);
    expect(HIDDEN).toBeLessThan(15);
    for (const rents of Object.values(PLANS)) expect(Math.abs(rents.reduce((s, x, i) => s + x * F15[i]!, 0) - PRICE)).toBeLessThan(3);
    expect(PLANS.ballooned[3]).toBe(9_50_262);
    expect(PLANS.deferred[1]).toBe(5_03_677);
    expect(ADVANCE).toBe(Math.round(10_00_000 / 3.2832));
    expect(0.8696 + 1.1 * 0.7561 + 1.21 * 0.6575 + 1.331 * 0.5718).toBeCloseTo(3.258, 4);
  });

  it('checks, cards and hand-written figures hold', () => {
    expect(10_00_000 / 2.7982).toBeCloseTo(3_57_373, 0);
    expect(10_00_000 / AU).toBeCloseTo(3_29_240, 0);
    expect((10_00_000 / 2.7982) * 0.75).toBeCloseTo(2_68_030, -1);
    expect(10_00_000 / 1.2293).toBeCloseTo(8_13_471, 0);
    expect(10_00_000 / (0.8696 + 0.7561)).toBeCloseTo(6_15_120, 0);
    expect(PLANS.level[0]! * 2).toBe(7_00_526);
    expect(75_00_000 / 3.1699).toBeCloseTo(23_66_005, 0);
    expect(25_00_000 / 2.6901).toBeCloseTo(9_29_334, -1);
    expect([level(10, 4), level(18, 4)]).toEqual([expect.closeTo(3.1699, 4), expect.closeTo(2.6901, 4)]);
    // Flat 8% for five years: rents of 28% of the price.
    expect(1 / 0.28).toBeLessThan(level(12, 5));
    expect(level(12.4, 5)).toBeCloseTo(1 / 0.28, 2);
    const cut = 90_000 - 18_000 * 0.3 * 3.8897;
    expect(2_50_000 - cut / 3.8897 / 0.7).toBeCloseTo(2_24_660, 0);
    expect(2_50_000 - 90_000 / 3.8897 / 0.7).toBeCloseTo(2_16_946, 0);
    expect(2_50_000 - cut / 3.8897).toBeCloseTo(2_32_262, 0);
    const van = (r: number) => 2_00_000 * (1 + level(r, 2)) + 1_20_000 * (1 + r / 100) ** -3;
    expect(van(11)).toBeCloseTo(6_30_244, -1);
    expect(van(13) / 10).toBeCloseTo(61_679, -1);
    expect(van(15.7)).toBeCloseTo(6_00_000, -3);
    expect((9 - 0.8 * 11) / 0.2).toBeCloseTo(1, 9);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
