import { describe, expect, it } from 'vitest';
import { CORNERS, HOURS, MIX, NEED, TOYS, WOOD, cornerWorth, pack, worth } from '@/content/C/C36.pack';
import { templates } from '@/generators/C/C36';
import { packSuite } from './C01.suite';

describe('C36 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the toys example hold', () => {
    expect(NEED).toEqual({ hours: 3000 + 1800 + 2100, wood: 1200 + 2700 + 700 });
    expect(NEED.hours).toBeGreaterThan(HOURS);
    expect(NEED.wood).toBeLessThan(WOOD);
    expect(MIX).toEqual([600, 900, 100]);
    expect(worth(MIX)).toBe(90_000 + 81_000 + 7200);
    // 250 tops promised: 750 hours for tops and 1,800 for puzzles leave 2,550, or 510 carts.
    expect(worth(MIX) - worth([510, 900, 250])).toBe(2700);
    // 360 carts bought at 60 more: every toy that can be sold is sold.
    const all = worth(TOYS.map((t) => t.demand)) - 360 * 60;
    expect(240 * 5 + 900 * 2 + 700 * 3).toBe(HOURS);
    expect(all - worth(MIX)).toBe(43_200 - 21_600);
    // Kites in the 300 hours of tops: 150 × 50 against 100 × 72.
    expect(150 * 50 - 100 * 72).toBe(300);
  });

  it('the figures of the two limits hold', () => {
    for (const c of CORNERS) expect(3 * c.chairs + c.stools <= 900 && 2 * c.chairs + 2 * c.stools <= 1000).toBe(true);
    expect(CORNERS.map(cornerWorth)).toEqual([27_000, 25_000, 33_000]);
    // No whole plan does better.
    let most = 0;
    for (let c = 0; c <= 300; c += 1) most = Math.max(most, cornerWorth({ chairs: c, stools: Math.min(900 - 3 * c, 500 - c) }));
    expect(most).toBe(33_000);
  });
});
