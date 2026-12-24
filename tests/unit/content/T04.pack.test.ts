import { describe, expect, it } from 'vitest';
import { BEST, CENTRE, FLOWS, PROPOSED, RANGES, RATING, RATING2, SITES, TODAY, pack } from '@/content/T/T04.pack';
import { siteCost } from '@/engine/operations/location';
import { templates } from '@/generators/T/T04';
import { packSuite } from './C01.suite';

describe('T04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([RATING.A, RATING.B, RATING2.A, RATING2.B].map((x) => Math.round(x * 100) / 100)).toEqual([69, 68.5, 67.5, 69]);
    expect(CENTRE).toEqual({ x: 56, y: 51, load: 1000 });
    expect(RANGES).toEqual([{ site: 0, from: 0 }, { site: 1, from: 20_000 }, { site: 2, from: 40_000 }]);
    // P and R meet at 30,000, where Q is cheaper.
    expect(SITES.map((s) => siteCost(s, 30_000))).toEqual([4_600_000, 4_300_000, 4_600_000]);
    expect(SITES.map((s) => siteCost(s, 36_000))).toEqual([5_320_000, 4_840_000, 4_960_000]);
    expect(SITES.map((s) => siteCost(s, 60_000)).slice(1)).toEqual([7_000_000, 6_400_000]);
    expect([TODAY, PROPOSED, BEST]).toEqual([7000, 4600, 4600]);
    // The exchange on the card: Store, Cooking, Filling, Office on the way.
    const rows = ['Store', 'Cooking', 'Filling', 'Office'];
    const cost = (order: string[]) => FLOWS.reduce((t, f) => t + f.trips * 20 * Math.abs(order.indexOf(rows[f.a]!) - order.indexOf(rows[f.b]!)), 0);
    expect(cost(['Store', 'Office', 'Filling', 'Cooking'])).toBe(7000);
    expect(cost(['Office', 'Store', 'Filling', 'Cooking'])).toBe(5200);
    expect(cost(['Office', 'Store', 'Cooking', 'Filling'])).toBe(4600);
  });
});
