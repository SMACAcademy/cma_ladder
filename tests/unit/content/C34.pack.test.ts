import { describe, expect, it } from 'vitest';
import { CHOICES, DEMAND, DEMAND_CONTRIBUTION, GAIN, NOW, PROFIT, SLUMP_FLOOR, fullCost, pack } from '@/content/C/C34.pack';
import { templates } from '@/generators/C/C34';
import { packSuite } from './C01.suite';

describe('C34 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the prices agree with a hand working', () => {
    // 14,000 x 120 = 16,80,000 less 12,60,000. Full cost 180 + 90.
    expect([PROFIT, fullCost(14_000), fullCost(10_000)]).toEqual([420_000, 270, 306]);
    expect([270 / 0.9, 270 * 1.1, 306 / 0.9]).toEqual([300, expect.closeTo(297, 6), expect.closeTo(340, 6)]);
    expect((NOW.capital * 0.12) / NOW.units).toBe(30);
    expect(DEMAND_CONTRIBUTION).toEqual([1_650_000, 1_680_000, 1_742_000, 1_764_000, 1_725_000]);
    const sales = DEMAND.map(([p, u]) => p * u);
    expect(Math.max(...sales)).toBe(280 * 16_500);
  });

  it('the four choices on the order, the slump and the small examples', () => {
    expect(GAIN).toBe(225 - 185);
    expect(CHOICES).toEqual({ refuse: 0, lostSales: 320_000 - 240_000, overtime: 320_000 - 70_000 - 20_000, part: 240_000 });
    expect(2000 * 35 + 20_000 - 2000 * 40).toBe(10_000);
    expect(SLUMP_FLOOR).toBe(205);
    expect(247 / 0.95).toBeCloseTo(260, 6);
    expect(185 + (2000 * 120) / 8000).toBe(215);
  });

  it('the price scale is drawn in proportion', () => {
    const block = pack.lesson.find((b) => b.type === 'diagram');
    const svg = block?.type === 'diagram' ? block.svg : '';
    const ticks = [...svg.matchAll(/<line x1="53" y1="([\d.]+)"/g)].map((m) => Number(m[1]));
    const prices = [...svg.matchAll(/₹ (\d+)<\/text>/g)].map((m) => Number(m[1]));
    expect(prices).toEqual([185, 205, 215, 270, 300, 320]);
    ticks.forEach((y, i) => expect(ticks[0]! - y).toBe((prices[i]! - prices[0]!) * 2));
    for (const p of prices) expect(block?.type === 'diagram' ? block.alt : '').toContain(`₹ ${p}`);
  });
});
