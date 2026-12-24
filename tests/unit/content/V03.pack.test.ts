import { describe, expect, it } from 'vitest';
import { BARS, CYCLES, F, KIOSK, STAYS, VAN, pack } from '@/content/V/V03.pack';
import { templates } from '@/generators/V/V03';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V03 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the van agrees with a hand working', () => {
    expect(F).toEqual([0.909, 0.826, 0.751, 0.683]);
    expect(CYCLES[0]!.yearly).toBeCloseTo((600 + 54.54 - 363.6) / 0.909, 6);
    expect(CYCLES[1]!.yearly).toBeCloseTo((600 + 54.54 + 74.34 - 239.54) / 1.735, 6);
    expect(CYCLES[2]!.yearly).toBeCloseTo((600 + 54.54 + 74.34 + 112.65 - 165.22) / 2.486, 6);
    expect(CYCLES[3]!.yearly).toBeCloseTo((600 + 54.54 + 74.34 + 112.65 + 157.09 - 75.13) / 3.169, 6);
    expect(CYCLES.map((c) => Math.round(c.yearly))).toEqual([320, 282, 272, 291]);
    expect(Math.round(CYCLES[2]!.yearly * 1000)).toBe(272_047);
    // A single cycle of one year is the cheapest in total.
    expect(Math.min(...CYCLES.map((c) => c.cost))).toBe(CYCLES[0]!.cost);
    BARS.forEach((b, i) => expect(b.running + b.value).toBeCloseTo(CYCLES[i]!.yearly, 9));
    for (let i = 1; i < 4; i++) {
      expect(BARS[i]!.running).toBeGreaterThan(BARS[i - 1]!.running);
      expect(BARS[i]!.value).toBeLessThan(BARS[i - 1]!.value);
    }
    expect(180 * 1.1 + 190 - 100).toBeCloseTo(288, 9);
    // The check with two years only.
    expect(CYCLES[0]!.yearly * 1.735).toBeGreaterThan(CYCLES[1]!.cost);
    expect(VAN.price).toBe(600);
  });

  it('the kiosk agrees with a hand working, forwards and backwards', () => {
    const hand = [
      240 * 0.909 + 330 * 0.909 - 500,
      240 * 0.909 + 200 * 0.826 + 210 * 0.826 - 500,
      240 * 0.909 + 200 * 0.826 + 120 * 0.751 + 130 * 0.751 - 500,
      240 * 0.909 + 200 * 0.826 + 120 * 0.751 + 60 * 0.683 - 500,
    ];
    hand.forEach((x, i) => expect(STAYS[i]).toBeCloseTo(x, 9));
    expect(STAYS.indexOf(Math.max(...STAYS))).toBe(2);
    expect(60 / 1.1).toBeLessThan(KIOSK.exits[2]!);
    expect(250 / 1.1).toBeCloseTo(227.3, 1);
    expect((200 + 250 / 1.1) / 1.1).toBeGreaterThan(330);
    expect(STAYS[3]! + 68.3).toBeGreaterThan(STAYS[2]!);
    expect(160 / 1.1).toBeCloseTo(145.5, 1);
  });

  it('cards, steps and hand-written figures hold', () => {
    expect(2_00_000 * 1.05 ** 3).toBeCloseTo(2_31_525, 6);
    expect(2_31_525 * 0.751).toBeCloseTo(1_73_875, -0.5);
    expect((3_00_000 * 0.5) / 1.1).toBeCloseTo(1_36_364, 0);
    expect(6_60_000 / 3.037).toBeCloseTo(2_17_320, 0);
    expect(1 - (1.06 / 1.14) ** 5).toBeCloseTo(0.305, 3);
    expect(3_00_000 + 2_00_000 * 0.826).toBe(4_65_200);
    expect(3_00_000 * 1.826).toBeCloseTo(5_47_800, 6);
    expect((2_72_000 * 2.486 + 3_60_000 * 0.683) / 3.169).toBeCloseTo(2_90_966, 0);
    expect((3 * 2_72_000 + 3_60_000) / 4).toBe(2_94_000);
    expect(2_40_000 * 2.486 - (2_60_000 * 0.909 + 2_10_000 * 1.577)).toBeCloseTo(29_130, 6);
    const w = (x: number) => (4 + x) / 1.25 - 10;
    expect(w(0.5 * 11 + 0.5 * 7)).toBeCloseTo(0.4, 9);
    expect(w(0.5 * 11 + 0.5 * 2)).toBeCloseTo(-1.6, 9);
    expect(w(7)).toBeCloseTo(-1.2, 9);
    const years = [[4_00_000, 3.312, 1_20_773], [6_60_000, 5.747, 1_14_843], [4_00_000, 2.914, 1_37_268], [6_60_000, 4.639, 1_42_272]] as const;
    for (const [p, a, y] of years) expect(Math.round(p / a)).toBe(y);
    // The advice on two compressors.
    expect([9 / 2.487, 13 / 3.791].map((x) => x.toFixed(2))).toEqual(['3.62', '3.43']);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
