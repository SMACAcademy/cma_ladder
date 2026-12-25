import { describe, expect, it } from 'vitest';
import { ASSUMED, FACTORS, FADING, KETTLES, SLOW, pack } from '@/content/V/V19.pack';
import { CURVE } from '@/content/V/V19.drawing';
import { templates } from '@/generators/V/V19';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V19 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the worked example agrees with a hand working', () => {
    expect(FACTORS).toEqual([1, 2, 3].map((y) => Math.round(1000 / 1.14 ** y) / 1000));
    expect(KETTLES.dividends).toEqual([6, 7.2, 8.64]);
    expect([KETTLES.next, KETTLES.later, KETTLES.presentDividends, KETTLES.presentLater]).toEqual([9.16, 114.5, 16.63, 77.29]);
    expect(KETTLES.value).toBeCloseTo(93.92, 9);
    expect(SLOW).toBeCloseTo(66.25, 9);
    expect(FADING).toBeCloseTo(92.5, 9);
    expect(ASSUMED).toBeCloseTo((110 * 14 - 500) / 115, 9);
    expect((5 * (1 + ASSUMED / 100)) / (0.14 - ASSUMED / 100)).toBeCloseTo(110, 6);
    for (const [g, v] of CURVE) expect(600 / (14 - g)).toBeCloseTo(v, 1);
  });

  it('cards and hand-written figures hold', () => {
    expect((10 + 122) / 1.1).toBeCloseTo(120, 9);
    expect(8.4 / 0.08).toBeCloseTo(105, 9);
    expect(8.4 / 0.13).toBeCloseTo(64.62, 2);
    expect(105 * 1.05).toBeCloseTo(110.25, 9);
    expect(4.8 / 0.16).toBeCloseTo(30, 9);
    expect(8.4 / 120 + 0.05).toBeCloseTo(0.12, 9);
    expect((105 * 0.13 - 8) / 113).toBeCloseTo(0.05, 9);
    expect(200 - 18 / 0.12).toBeCloseTo(50, 9);
    expect(4.8 / 0.06 - 12 / 0.12).toBeCloseTo(-20, 9);
    expect(10.5 / 208 + 0.05).toBeCloseTo(0.1005, 4);
    expect(10.5 / 218 + 0.05).toBeCloseTo(0.0982, 4);
    expect(10 / 218 + 0.05).toBeCloseTo(0.0959, 4);
    expect((((468 * 3) / 4) * 1.07) / 1.08).toBeCloseTo(347.75, 2);
    expect((468 * 4 * 1.07) / (3 * 1.08)).toBeCloseTo(618.2, 0);
    expect((10 * (1.05 + 0.4)) / 0.08).toBeCloseTo(181.25, 9);
    expect((10 * (1.15 + 0.4)) / 0.08).toBeCloseTo(193.75, 9);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
