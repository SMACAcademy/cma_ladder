import { describe, expect, it } from 'vitest';
import { cheapest, cost, lampPrice, lamps, pack, price, profit, second, shop, slopeOf, stock } from '@/content/N/N14.pack';
import { highest, lowest } from '@/engine/operations/optimum';
import { templates } from '@/generators/N/N14';
import { packSuite } from './C01.suite';

const near = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

describe('N14 topic pack', () => {
  packSuite(pack, templates, 20);

  it('starch works: both level points, the top by a search and by its neighbours, and MR = MC', () => {
    for (const x of [1, 2, 6, 12, 15]) expect(near(profit, x)).toBeCloseTo(slopeOf(x), 4);
    expect([slopeOf(2), slopeOf(12)]).toEqual([0, 0]);
    expect([second(2), second(12)]).toEqual([10, -10]);
    expect(highest(profit, 0, 16)).toBeCloseTo(12, 5);
    expect(lowest(profit, 0, 12)).toBeCloseTo(2, 5);
    expect([price(12), Math.round(profit(12)), profit(0)]).toEqual([126, 84, -60]);
    expect(near((x) => x * price(x), 12)).toBeCloseTo(102, 4);
    expect(near(cost, 12)).toBeCloseTo(102, 4);
    // Limits: 5 tonnes are better than nothing, 3 are not.
    expect(profit(5)).toBeGreaterThan(-60);
    expect(profit(3)).toBeLessThan(-60);
    expect(Math.round(profit(3))).toBe(-78);
  });

  it('the lesson holds every rule that the questions ask for, and each example is right', () => {
    const table = pack.lesson.find((b) => b.type === 'table');
    const rows = table?.type === 'table' ? table.table.rows.map((r) => r[0]) : [];
    for (const f of ['ax', 'xⁿ', 'a/x', '√x', 'ln x', 'e^(mx)', 'u × v']) expect(rows).toContain(f);
    for (const x of [5, 20, 80]) {
      const e = Math.exp(-0.02 * x);
      expect(near((v) => Math.exp(-0.02 * v), x)).toBeCloseTo(-0.02 * e, 6);
      expect(near((v) => v * Math.exp(-0.02 * v), x)).toBeCloseTo(e - 0.02 * x * e, 6);
    }
  });

  it('stools, sugar and lamps, each by trying many values', () => {
    expect(cheapest).toBeCloseTo(30, 4);
    expect([shop(30) / 30, Math.round(near(shop, 30))]).toEqual([360, 360]);
    expect(lowest(stock, 10, 7200)).toBeCloseTo(1200, 2);
    expect([stock(1200), stock(2400)]).toEqual([12000, 13200]);
    const best = (t: number) => highest((x) => x * lampPrice(x) - (500 + 40 * x + 2 * x * x) - t * x, 0, 60);
    for (const t of [0, 16, 80]) expect(best(t)).toBeCloseTo(lamps(t), 4);
    expect([lamps(0), lamps(16), lampPrice(20), lampPrice(18)]).toEqual([20, 18, 160, 164]);
    expect(highest((t) => t * lamps(t), 0, 160)).toBeCloseTo(80, 4);
    expect(80 * lamps(80)).toBe(800);
    // The tile maker: with a straight line p = a − bx, half of the ₹ 30 is passed on.
    const tile = (c: number) => { const x = highest((v) => v * (200 - v) - c * v, 0, 200); return 200 - x; };
    expect(tile(30) - tile(0)).toBeCloseTo(15, 4);
  });
});
