import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { LINE, MIX, PRICE_ROWS, PROPOSALS, needOf, pack, priceRow } from '@/content/K/K12.pack';
import { templates } from '@/generators/K/K12';
import { packSuite } from './C01.suite';

describe('K12 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the demand line and the five prices hold, and no other price earns more', () => {
    expect(LINE).toEqual({ top: 3600, perRupee: 5 });
    expect(PRICE_ROWS.map((x) => [x.units, x.each, x.total, x.profit])).toEqual([
      [7000, 800, 5_600_000, 2_000_000],
      [6000, 1000, 6_000_000, 2_400_000],
      [5500, 1100, 6_050_000, 2_450_000],
      [5000, 1200, 6_000_000, 2_400_000],
      [4000, 1400, 5_600_000, 2_000_000],
    ]);
    for (let p = 1400; p <= 3600; p += 1) expect(priceRow(p).profit).toBeLessThanOrEqual(2_450_000);
    // With ₹ 100 more of cost, ₹ 2,550 is best.
    const later = (p: number) => priceRow(p).units * (p - 1500);
    for (let p = 1500; p <= 3600; p += 1) expect(later(p)).toBeLessThanOrEqual(later(2550));
  });

  it('the proposals need the volumes shown', () => {
    expect(PROPOSALS.map(needOf)).toEqual([6600, 7000, 7200]);
    for (const p of PROPOSALS) expect(needOf(p) * p.each - MIX.fixed - p.extra).toBe(MIX.want);
    expect(priceRow(2300).units).toBe(6500);
    expect((2_400_000 + MIX.fixed) / 800).toBe(7500);
  });

  it('the figures of the steps, cards and hand-written questions hold', () => {
    const full = MIX.cost + MIX.fixed / MIX.units;
    expect([full, full * 1.2]).toEqual([2000, MIX.price]);
    expect(full + (0.2 * (MIX.plant + (MIX.units * full * 3) / 12)) / MIX.units).toBe(2300);
    expect(toDecimals(100 * (1 - 1000 / 1100), 2)).toBe('9.09');
    const show = (p: number) => Math.min(200, 120 + ((300 - p) * 8) / 10) * (p - 50);
    expect([show(200), show(250), show(300)]).toEqual([30_000, 32_000, 30_000]);
    for (let p = 50; p <= 450; p += 1) expect(show(p)).toBeLessThanOrEqual(32_000);
    expect([100_000 * 0.8, 180_000 * 0.5, 700_000 * 0.8 - 780_000 * 0.5]).toEqual([80_000, 90_000, 170_000]);
  });
});
