import { describe, expect, it } from 'vitest';
import { BANDS, BUY, BUYING, CHEAPEST, DAY, FILL, IN_HAND, KITE, LEAD, LOSS, LOTS, POINT, PRICES, RATIO, REVIEW, SEASON, SHORT, Z, pack } from '@/content/T/T30.pack';
import { chanceBelow } from '@/engine/operations/stockpoints';
import { templates } from '@/generators/T/T30';
import { packSuite } from './C01.suite';

const total = (lot: number, price: number) => BUYING.demand * price + (BUYING.demand / lot) * BUYING.perOrder + (lot / 2) * price * BUYING.rate;
const earns = (order: number) => SEASON.demand.reduce((t, d, i) => t + SEASON.chance[i]! * (Math.min(d, order) * KITE.sale + Math.max(0, order - d) * KITE.left - order * KITE.cost), 0);

describe('T30 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the lanterns: both levels cover 95% of all cases', () => {
    expect(POINT).toEqual({ average: 540, spread: 60, safety: 99, level: 639 });
    expect(FILL).toEqual({ average: 1500, spread: 100, safety: 165, level: 1665 });
    expect(FILL.level - IN_HAND).toBe(1185);
    for (const [days, level] of [[LEAD, POINT.level], [LEAD + REVIEW, FILL.level]] as const) {
      expect(chanceBelow((level - days * DAY.mean) / Math.sqrt(days * DAY.sd ** 2))).toBeCloseTo(0.95, 2);
    }
    expect(Z).toBe(1.65);
    expect(SHORT).toBeGreaterThan(1.2);
    expect(SHORT).toBeLessThan(1.3);
    expect(1 - SHORT / 900).toBeGreaterThan(0.998);
  });

  it('the paint: no lot is cheaper than 2,000 tins', () => {
    expect(BANDS.map((b) => [Math.round(b.ideal), b.fit])).toEqual([[949, 'beyond'], [1000, 'yes'], [1011, 'raise']]);
    expect(LOTS.map((l) => [l.lot, Math.round(l.purchase), l.ordering, Math.round(l.holding), Math.round(l.total)])).toEqual([[1000, 405_000, 4500, 4500, 414_000], [2000, 396_000, 2250, 8800, 407_050]]);
    for (let q = 1; q <= 9000; q++) expect(total(q, PRICES.filter((p) => p.from <= q).at(-1)!.price)).toBeGreaterThanOrEqual(407_050 - 1e-6);
    expect(CHEAPEST.lot).toBe(2000);
  });

  it('the kites: 130 earn the most', () => {
    expect([RATIO, BUY]).toEqual([0.75, 130]);
    const profits = SEASON.demand.map(earns);
    expect(Math.max(...profits)).toBe(profits[3]);
    const loss = (q: number) => SEASON.demand.reduce((t, d, i) => t + SEASON.chance[i]! * (d > q ? (d - q) * 30 : (q - d) * 10), 0);
    expect(loss(BUY)).toBeCloseTo(LOSS, 6);
    expect(Math.min(...SEASON.demand.map(loss))).toBe(loss(BUY));
    expect(JSON.stringify(pack.lesson)).toContain(`₹ ${Math.round(profits[3]!).toLocaleString('en-IN')} on average`);
  });

  it('the figures of the written questions hold', () => {
    const lot = (q: number, p: number) => 8000 * p + (8000 / q) * 200 + (q / 2) * p * 0.25;
    expect([lot(800, 20), lot(2000, 19)]).toEqual([164_000, 157_550]);
    for (let q = 100; q < 2000; q += 10) expect(lot(q, 20)).toBeGreaterThanOrEqual(164_000);
    const stock = (days: number) => (30 * days) / 2 + 2 * Math.sqrt((days + 6) * 36);
    expect(stock(10) - stock(3)).toBe(117);
  });
});
