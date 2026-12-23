import { describe, expect, it } from 'vitest';
import {
  closingStockValue,
  closingUnits,
  costSheet,
  estimate,
  materialConsumed,
  overheadRate,
  priceFromProfitOnCost,
  priceFromProfitOnSales,
  profitOnCostFromSales,
  profitOnSalesFromCost,
} from '@/engine/costing/costSheet';

/** Every expected figure below was worked by hand. */
describe('costSheet', () => {
  it('material consumed takes stocks, carriage inward and returns', () => {
    expect(materialConsumed({ opening: 18000, purchases: 142000, carriageInward: 4000, returns: 3000, closing: 21000 })).toBe(140000);
    expect(materialConsumed({ purchases: 50000 })).toBe(50000);
  });

  it('builds every stage from material to profit', () => {
    const s = costSheet({
      material: { opening: 18000, purchases: 142000, carriageInward: 4000, returns: 3000, closing: 21000 },
      directWages: 90000,
      directExpenses: 10000,
      factoryOverheads: 54000,
      workInProgress: { opening: 12000, closing: 16000 },
      administration: 29000,
      finishedGoods: { opening: 25000, closing: 34000 },
      sellingDistribution: 20000,
      sales: 400000,
    });
    expect(s).toEqual({
      materialConsumed: 140000,
      primeCost: 240000,
      grossWorksCost: 294000,
      worksCost: 290000,
      costOfProduction: 319000,
      costOfGoodsSold: 310000,
      costOfSales: 330000,
      profit: 70000,
    });
  });

  it('without stocks or later overheads the later stages carry the earlier cost', () => {
    const s = costSheet({ material: 60000, directWages: 40000, factoryOverheads: 20000 });
    expect([s.primeCost, s.worksCost, s.costOfProduction, s.costOfGoodsSold, s.costOfSales, s.profit]).toEqual([100000, 120000, 120000, 120000, 120000, null]);
  });

  it('shows a loss as a negative profit', () => {
    expect(costSheet({ material: 60000, directWages: 40000, sales: 90000 }).profit).toBe(-10000);
  });

  it('rejects amounts that cannot be', () => {
    expect(() => costSheet({ material: -1, directWages: 0 })).toThrow(RangeError);
    expect(() => costSheet({ material: 1, directWages: Number.NaN })).toThrow(RangeError);
    expect(() => materialConsumed({ purchases: 100, closing: 200 })).toThrow(RangeError);
  });
});

describe('rates, prices and stock', () => {
  it('overhead rate on a base', () => {
    expect(overheadRate(54000, 90000)).toBe(60);
    expect(() => overheadRate(10, 0)).toThrow(RangeError);
  });

  it('profit on cost and on sales', () => {
    expect(priceFromProfitOnCost(80000, 25)).toBe(100000);
    expect(priceFromProfitOnSales(80000, 20)).toBe(100000);
    expect(profitOnSalesFromCost(25)).toBe(20);
    expect(profitOnCostFromSales(20)).toBe(25);
    expect(profitOnSalesFromCost(profitOnCostFromSales(30))).toBeCloseTo(30, 10);
    expect(() => priceFromProfitOnSales(1, 100)).toThrow(RangeError);
  });

  it('closing units and their value', () => {
    expect(closingUnits({ opening: 200, produced: 5000, sold: 4700 })).toBe(500);
    expect(closingStockValue(250000, 5000, 500)).toBe(25000);
    expect(() => closingUnits({ produced: 10, sold: 11 })).toThrow(RangeError);
  });
});

describe('estimate', () => {
  it('works from wages to works cost to the price', () => {
    // Prime 1,00,000; overheads 50% of 40,000 = 20,000; works 1,20,000; 10% and 5% of works; cost 1,38,000.
    const e = estimate({ material: 60000, directWages: 40000, factoryPctOfWages: 50, administrationPctOfWorks: 10, sellingPctOfWorks: 5, profitPct: 20, profitOn: 'cost' });
    expect([e.primeCost, e.worksCost, e.costOfProduction, e.costOfSales, e.price, e.profit]).toEqual([100000, 120000, 132000, 138000, 165600, 27600]);
  });

  it('with profit on the price', () => {
    const e = estimate({ material: 60000, directWages: 40000, factoryPctOfWages: 50, profitPct: 20, profitOn: 'price' });
    expect([e.costOfSales, e.price, e.profit]).toEqual([120000, 150000, 30000]);
  });
});
