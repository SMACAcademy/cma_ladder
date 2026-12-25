import { describe, expect, it } from 'vitest';
import { MARKET, STEEL, VOLUME, WAGES, pack } from '@/content/K/K28.pack';
import { templates } from '@/generators/K/K28';
import { packSuite } from './C01.suite';

describe('K28 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect([STEEL.price, STEEL.usage]).toEqual([{ planning: -8 * 5500, operating: 2 * 5500, total: -6 * 5500 }, { planning: -24_000, operating: -6000, total: -30_000 }]);
    expect([WAGES.price, WAGES.usage]).toEqual([{ planning: -6 * 2080, operating: -2080, total: -7 * 2080 }, { planning: 0, operating: -7200, total: -7200 }]);
    // Usual cost variance of the month.
    expect(STEEL.cost.total + WAGES.cost.total).toBe(1000 * (300 + 180) - 5500 * 66 - 2080 * 97);
    expect([MARKET.size, MARKET.share, VOLUME]).toEqual([-51_000, 17_000, -34_000]);
    const text = JSON.stringify(pack);
    // 84,760 above the standard, of which 80,480 comes from the plan.
    for (const s of ['₹ 84,760', '₹ 80,480', '11,000 favourable', '₹ 51,000 adverse', '₹ 17,000 favourable', '₹ 34,000 adverse']) expect(text).toContain(s);
  });

  it('the figures of the cards are right', () => {
    expect((5 * 60 - 5.4 * 68) * 1000).toBeCloseTo(-67_200, 6);
    expect(5400 * 68 - 5500 * 66).toBe(4200);
    // The two customs differ by the extra quantity at the change in price.
    expect(-67_200 - STEEL.cost.planning).toBe(100 * 8);
    expect(JSON.stringify(pack)).toContain('₹ 68,000 adverse');
    expect([(100 * 138) / 120, 720 / 0.9, 720 * 1.1]).toEqual([115, 800, 792].map((x) => expect.closeTo(x, 9)));
  });
});
