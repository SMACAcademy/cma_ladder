import { describe, expect, it } from 'vitest';
import { FIGURES as F, PRESS, pack } from '@/content/F/F20.pack';
import { templates } from '@/generators/F/F20';
import { packSuite } from './C01.suite';

describe('F20 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the press hold', () => {
    expect(PRESS.flows).toEqual([70_000, 80_000, 60_000, 50_000]);
    expect(F.pv).toBeCloseTo(63_630 + 66_080 + 45_060 + 34_150, 6);
    expect(F.npv).toBeCloseTo(8920, 6);
    expect(F.npvHigh).toBeCloseTo(61_390 + 61_520 + 40_500 + 29_600 - 200_000, 6);
    expect(F.index).toBeCloseTo(1.0446, 4);
    expect(F.irr).toBeCloseTo(10 + (8920 / 15_910) * 4, 8);
    expect(F.plain).toBeCloseTo(2 + 50 / 60, 8);
    expect(F.discounted).toBeCloseTo(3 + 25_230 / 34_150, 8);
    expect(F.end).toBeCloseTo(93_170 + 96_800 + 66_000 + 50_000, 6);
    expect(200_000 * (1 + F.mirr / 100) ** 4).toBeCloseTo(305_970, 4);
    expect(F.mirr).toBeGreaterThan(10);
    expect(F.mirr).toBeLessThan(F.exact);
    // Reinvested at 8%: 70,000 × 1.259712 + 80,000 × 1.1664 + 64,800 + 50,000.
    expect(F.mnpv).toBeCloseTo((88_179.84 + 93_312 + 114_800) * 0.683 - 200_000, 4);
    // The exact IRR: what is owed, growing at that rate, is cleared by the last inflow.
    const owed = PRESS.flows.reduce((o, f) => o * (1 + F.exact / 100) - f, 200_000);
    expect(owed).toBeCloseTo(0, 4);
    expect(Math.abs(F.exact - F.irr)).toBeLessThan(0.1);
  });

  it('the figures of the written questions hold', () => {
    expect(208_920 / 180_000).toBeCloseTo(1.16, 2);
    expect(100_000 - 120_000 / 1.15).toBeCloseTo(-4348, 0);
    expect(100_000 - 120_000 / 1.25).toBeGreaterThan(0);
    // The press at 13%.
    expect(70 / 1.13 + 80 / 1.13 ** 2 + 60 / 1.13 ** 3 + 50 / 1.13 ** 4).toBeLessThan(200);
  });
});
