import { describe, expect, it } from 'vitest';
import {
  averageStock, bestLot, bestPurchase, chanceBelow, costOfLot, cover, criticalRatio, expectedLoss, expectedProfit, expectedSales, priceBands, reorderPoint, reviewOrder, shortageAt, spreadOver, upTo,
} from '@/engine/operations/stockpoints';

describe('stock for demand that varies', () => {
  it('adds the variances of the days, and not the deviations', () => {
    const [sd, days] = [7, 6];
    expect(spreadOver(sd, days)).toBeCloseTo(Math.sqrt(Array.from({ length: days }, () => sd ** 2).reduce((a, b) => a + b, 0)), 12);
    expect(() => spreadOver(-1, 4)).toThrow(RangeError);
  });

  it('agrees with a count of all ways in which two or three days can go', () => {
    // A day needs 8, 10 or 12 with chances 1/4, 1/2, 1/4: average 10, variance 2.
    const day = [[8, 0.25], [10, 0.5], [12, 0.25]] as const;
    let sums = new Map([[0, 1]]);
    for (let d = 1; d <= 3; d++) {
      const next = new Map<number, number>();
      for (const [s, p] of sums) for (const [x, q] of day) next.set(s + x, (next.get(s + x) ?? 0) + p * q);
      sums = next;
      const mean = [...sums].reduce((t, [s, p]) => t + s * p, 0);
      const variance = [...sums].reduce((t, [s, p]) => t + (s - mean) ** 2 * p, 0);
      const c = cover({ mean: 10, sd: Math.sqrt(2) }, d, 0);
      expect(c.level).toBeCloseTo(mean, 12);
      expect(c.spread).toBeCloseTo(Math.sqrt(variance), 12);
    }
  });

  it('gives the chances of the usual z values, and the average shortage', () => {
    for (const [z, p] of [[0, 0.5], [1, 0.8413], [1.28, 0.8997], [1.65, 0.9505], [2.05, 0.9798], [2.33, 0.9901]] as const) expect(chanceBelow(z)).toBeCloseTo(p, 4);
    expect(chanceBelow(-1)).toBeCloseTo(0.1587, 4);
    for (const z of [-0.5, 0, 0.2, 1, 2.05]) {
      // Adds up small strips of the curve beyond z.
      let s = 0;
      const h = 0.001;
      for (let x = z + h / 2; x < 9; x += h) s += (x - z) * Math.exp((-x * x) / 2) * h;
      expect(shortageAt(z)).toBeCloseTo(s / Math.sqrt(2 * Math.PI), 5);
    }
  });

  it('works reorder points and orders at a review', () => {
    expect(reorderPoint({ mean: 40, sd: 10 }, 16, 1.65)).toEqual({ average: 640, spread: 40, safety: 66, level: 706 });
    expect(reorderPoint({ mean: 60, sd: 7 }, 6, 1.64, true).level).toBe(388);
    expect(reviewOrder({ mean: 20, sd: 5 }, 14, 7, 1.64, 180, 0, true)).toBe(278);
    expect(reviewOrder({ mean: 20, sd: 5 }, 14, 7, 1.64, 180, 100, true)).toBe(178);
    expect(reviewOrder({ mean: 20, sd: 5 }, 14, 7, 1.64, 900)).toBe(0);
    expect(averageStock(300, 40)).toBe(190);
  });
});

describe('price breaks', () => {
  const buying = { demand: 10_000, perOrder: 20, rate: 0.2 };
  const bands = [{ from: 1, price: 5 }, { from: 500, price: 4.5 }, { from: 1000, price: 3.9 }];

  it('sorts the bands and finds the cheapest lot', () => {
    expect(priceBands(buying, bands).map((x) => [Math.round(x.ideal), x.fit])).toEqual([[632, 'beyond'], [667, 'yes'], [716, 'raise']]);
    expect(bestLot(buying, bands).lot).toBe(1000);
    expect(costOfLot(buying, 1000, 3.9)).toEqual({ purchase: 39_000, ordering: 200, holding: 390, total: 39_590 });
  });

  it('no whole lot costs less, for many tables of prices', () => {
    for (let k = 0; k < 40; k++) {
      const b = { demand: 2000 + 300 * k, perOrder: 50 + 13 * (k % 9), rate: 0.1 + 0.02 * (k % 6) };
      const t = [{ from: 1, price: 40 }, { from: 200 + 20 * (k % 7), price: 39 - (k % 3) / 2 }, { from: 700 + 50 * (k % 5), price: 37 - (k % 4) / 2 }];
      const best = bestLot(b, t).cost.total;
      let least = Infinity;
      for (let q = 1; q <= 4000; q++) least = Math.min(least, costOfLot(b, q, t.filter((x) => q >= x.from).at(-1)!.price).total);
      expect(best).toBeLessThanOrEqual(least + 1e-6);
      expect(least - best).toBeLessThan(2);
    }
  });

  it('refuses a table that is out of order', () => {
    expect(() => priceBands(buying, [{ from: 1, price: 5 }, { from: 100, price: 6 }])).toThrow(RangeError);
  });
});

describe('one single purchase', () => {
  const season = { demand: [35, 36, 37, 38, 39, 40], chance: [0.1, 0.15, 0.25, 0.25, 0.15, 0.1] };
  const prices = { sale: 100, cost: 70, left: 20 };

  it('the critical ratio points to the order with the lowest loss and the highest profit', () => {
    expect(criticalRatio(prices)).toBe(0.375);
    expect(upTo(season.chance)).toEqual([0.1, 0.25, 0.5, 0.75, 0.9, 1]);
    expect(bestPurchase(season, prices)).toBe(37);
    const loss = season.demand.map((q) => expectedLoss(season, prices, q));
    expect(loss.map(Math.round)).toEqual([75, 53, 43, 53, 83, 125]);
    for (let left = 5; left <= 65; left += 5) {
      const p = { ...prices, left };
      const profit = Array.from({ length: 60 }, (_, q) => expectedProfit(season, p, q));
      expect(profit[bestPurchase(season, p)]).toBeCloseTo(Math.max(...profit), 9);
      // Loss and profit add up to what a purchase that always hits the demand would earn.
      season.demand.forEach((q) => expect(expectedLoss(season, p, q) + expectedProfit(season, p, q)).toBeCloseTo(37.5 * 30, 9));
    }
    expect(expectedSales(season, 37)).toBeCloseTo(36.65, 9);
  });
});
