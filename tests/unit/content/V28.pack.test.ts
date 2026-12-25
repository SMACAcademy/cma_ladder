import { describe, expect, it } from 'vitest';
import { BETA, MARKET_PART, MATRIX, PARTS, TRIO, VARIANCE, pack } from '@/content/V/V28.pack';
import { templates } from '@/generators/V/V28';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V28 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the fund of three shares agrees with a hand working', () => {
    expect(MATRIX).toEqual([[100, 100, 0], [100, 400, -120], [0, -120, 900]]);
    expect(VARIANCE).toBeCloseTo(25 + 36 + 36 + 30 - 14.4, 9);
    expect(Math.sqrt(112.6)).toBeCloseTo(10.61, 2);
    expect(0.5 * 10 + 0.3 * 20 + 0.2 * 30).toBeCloseTo(17, 9);
    expect(0.5 * 8 + 0.3 * 12 + 0.2 * 20).toBeCloseTo(11.6, 9);
    [0.5 * (50 + 30), 0.3 * (50 + 120 - 24), 0.2 * (-36 + 180)].forEach((x, i) => expect(PARTS[i]).toBeCloseTo(x, 9));
    expect(PARTS.map((x) => Math.round((x / VARIANCE) * 100))).toEqual([36, 39, 26]);
    expect(BETA).toBeCloseTo(0.53, 9);
    expect(MARKET_PART).toBeCloseTo(0.2809 * 225, 9);
    // The beta of each share is one it can have: its market part is below its variance.
    TRIO.betas.forEach((b, i) => expect((b * 15) ** 2).toBeLessThan(TRIO.sd[i]! ** 2));
    expect(MARKET_PART).toBeLessThan(VARIANCE);
    expect(Math.sqrt(112.6 + 28.8)).toBeCloseTo(11.89, 2);
    expect(Math.sqrt(112.6 + 14.4)).toBeCloseTo(11.27, 2);
    expect(Math.sqrt(49.4)).toBeCloseTo(7.03, 2);
    expect(Math.sqrt(63.2)).toBeCloseTo(7.95, 2);
  });

  it('cards and hand-written figures hold', () => {
    expect(Math.sqrt(1.5 * 0.6) - 1).toBeCloseTo(-0.051, 3);
    expect([70, 45].map((x) => Math.round((x / 115) * 100))).toEqual([61, 39]);
    expect((132 + 135 - 252 - 99 - 4) / 5).toBeCloseTo(-17.6, 9);
    expect((2757 - 1875) / (1765 - 1125)).toBeCloseTo(1.38, 2);
    expect(-1000 / 2_30_000).toBeCloseTo(-0.0043, 4);
    expect(2_29_000 / 2_00_000 - 1).toBeCloseTo(0.145, 9);
    expect((1.4 * 0.8 + 0.9 * 1.3) / 2).toBeCloseTo(1.145, 9);
    expect(Math.sqrt(300)).toBeCloseTo(17.3, 1);
    expect(Math.sqrt(2400 / 9)).toBeCloseTo(16.3, 1);
    expect([Math.sqrt(200), Math.sqrt(400 / 3), Math.sqrt(200)].map((x) => Number(x.toFixed(1)))).toEqual([14.1, 11.5, 14.1]);
    expect(Math.sqrt(1800 / 9)).toBeCloseTo(14.14, 2);
    expect([Math.sqrt(576), Math.sqrt(76)].map((x) => Number(x.toFixed(1)))).toEqual([24, 8.7]);
    expect(16 * (28 / 16) ** 2).toBe(49);
    expect(Math.hypot(24, 7)).toBe(25);
    expect(Math.hypot(24, 28)).toBeCloseTo(36.9, 1);
  });

  it('nothing in the drawing touches', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
