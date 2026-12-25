import { describe, expect, it } from 'vitest';
import { ABROAD, BLOCKS, COACH, HEATER, HOME, KEPT, ONE_PRICE, OVER, TWO_PRICES, marketRow, pack } from '@/content/K/K13.pack';
import { expectedFrom } from '@/engine/strategic/seats';
import { templates } from '@/generators/K/K13';
import { packSuite } from './C01.suite';

describe('K13 topic pack', () => {
  packSuite(pack, templates, 15);

  it('two markets: ₹ 6,000 is the best single price, and no pair of prices beats ₹ 7,000 and ₹ 5,500', () => {
    const total = (a: number, b: number) => marketRow(a, b).c1 + marketRow(a, b).c2;
    expect(ONE_PRICE).toEqual({ home: 6000, abroad: 6000, q1: 4000, q2: 2000, c1: 8_000_000, c2: 4_000_000 });
    expect(TWO_PRICES).toEqual({ home: 7000, abroad: 5500, q1: 3000, q2: 3000, c1: 9_000_000, c2: 4_500_000 });
    for (let p = HEATER; p <= HOME.top; p += 50) expect(total(p, p)).toBeLessThanOrEqual(12_000_000);
    for (let a = HEATER; a <= HOME.top; a += 100) for (let b = HEATER; b <= ABROAD.top; b += 100) expect(total(a, b)).toBeLessThanOrEqual(13_500_000);
    // With freight of ₹ 400 abroad.
    const abroad = (p: number) => 2 * (7000 - p) * (p - 4400);
    for (let p = 4400; p <= 7000; p += 10) expect(abroad(p)).toBeLessThanOrEqual(abroad(5700));
  });

  it('the coach: berths kept and tickets sold beyond the berths', () => {
    expect(KEPT.map((x) => x.worth)).toEqual([32_000, 34_650, 36_600, 37_500, 37_350, 35_450]);
    expect((100 * COACH.low) / COACH.full).toBeCloseTo(57.14, 2);
    expect(OVER).toEqual([2100, 1400, 1750, 3150]);
    const festival = [0, 5, 10, 15, 20, 25].map((k) => expectedFrom(BLOCKS, 40, k, 800, 1600));
    expect(festival.indexOf(Math.max(...festival))).toBe(4);
  });

  it('the figures of the steps, cards and hand-written questions hold', () => {
    expect((7200 * 0.75) / 1.08).toBeCloseTo(5000, 9);
    expect((1800 / 5400) * 3).toBeCloseTo(1, 9);
    expect((1_200_000 - 20_000 * 35) / 20_000).toBe(25);
    expect([(18 * 3000 + 10 * 2250) / 150_000, (7000 * 120 + 560_000) / 5600 - 120 + 45]).toEqual([0.51, 175]);
  });
});
