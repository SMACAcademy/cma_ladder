import { describe, expect, it } from 'vitest';
import { BEFORE, BOUGHT, DAILY, DAYS, DEMAND, EVEN, EXTRA, FOLLOW, LEVEL, MIXED, MIXED_STOCKS, MONTHLY, OPENING, OWN, RATES, STOCKS, STOCKS2, pack } from '@/content/T/T05.pack';
import { closingStocks, planCost } from '@/engine/operations/aggregate';
import { templates } from '@/generators/T/T05';
import { packSuite } from './C01.suite';

describe('T05 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([EVEN, OPENING]).toEqual([800, 100]);
    expect(STOCKS).toEqual([300, 400, -100, 0]);
    expect(STOCKS2).toEqual([400, 500, 0, 100]);
    expect(LEVEL).toEqual({ change: 2000, hold: 10_000, owe: 0, total: 12_000 });
    expect(FOLLOW).toEqual({ change: 28_000, hold: 0, owe: 0, total: 28_000 });
    // The mixed plan: 700 of its own each quarter, 400 bought in Q3.
    expect(closingStocks([OWN, OWN, OWN + BOUGHT, OWN], DEMAND)).toEqual(MIXED_STOCKS);
    expect(OWN).toBe(BEFORE);
    expect(MIXED).toBe(MIXED_STOCKS.reduce((a, b) => a + b, 0) * RATES.hold + BOUGHT * EXTRA);
    expect([MIXED, LEVEL.total - MIXED]).toEqual([8800, 3200]);
    // With twice the holding cost.
    const dear = { ...RATES, hold: 20 };
    expect(planCost([800, 800, 800, 800], DEMAND, dear, BEFORE, OPENING).total).toBe(22_000);
    expect(DAILY).toBe(60);
    expect(DAYS.map((d) => d * DAILY)).toEqual([960, 1200, 1440]);
    expect(MONTHLY.reduce((a, b) => a + b, 0)).toBe(3600);
    // The changed demand of the first check.
    expect(closingStocks([800, 800, 800, 800], [700, 500, 1300, 700])).toEqual([100, 400, -100, 0]);
  });

  it('no mix of own output and bought units that starts at today’s rate is cheaper than the one shown', () => {
    // Even own output from 500 to 800 units, with the rest bought in the third quarter.
    const cost = (own: number) => {
      const stocks = closingStocks([own, own, own, own], DEMAND);
      const bought = Math.max(0, -stocks[2]!);
      if (stocks[0]! < 0 || stocks[1]! < 0 || own < 700) return Infinity;
      const s4 = stocks[3]! + bought;
      return (own > BEFORE ? (own - BEFORE) * RATES.up : (BEFORE - own) * RATES.down) + (stocks[0]! + stocks[1]! + Math.max(0, stocks[2]!) + s4) * RATES.hold + bought * EXTRA;
    };
    for (let own = 700; own <= 800; own += 10) expect(cost(own)).toBeGreaterThanOrEqual(MIXED);
  });
});
