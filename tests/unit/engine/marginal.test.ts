import { describe, expect, it } from 'vitest';
import { bestMix, bothProfits, indifferencePoint, pvFromPeriods, pvRatio, salesFor, unitsFor } from '@/engine/costing/marginal';

describe('profit both ways', () => {
  // A unit sells at 100 with variable production cost 40 and variable selling cost 10. Fixed production cost 20,000 on 1,000 units: 20.
  const base = { price: 100, variable: 40, variableSelling: 10, fixedProduction: 20_000, fixedOther: 5000, fixedRate: 20 };

  it('stock rises: absorption profit is higher by the fixed overhead in the rise', () => {
    // 800 x 50 = 40,000 - 25,000 = 15,000. Absorption: 800 x 30 = 24,000 less selling 5,000: 19,000.
    const r = bothProfits({ ...base, made: 1000, sold: 800 });
    expect(r).toEqual({
      closingUnits: 200, closing: { marginal: 8000, absorption: 12_000 }, opening: { marginal: 0, absorption: 0 },
      contribution: 40_000, absorbed: 20_000, overAbsorbed: 0, marginal: 15_000, absorption: 19_000,
    });
  });

  it('stock falls and output is below normal', () => {
    // 1,050 x 50 = 52,500 - 25,000 = 27,500. Absorption: 1,050 x 30 = 31,500 - 2,000 under-absorbed - 5,000 = 24,500.
    const r = bothProfits({ ...base, made: 900, sold: 1050, opening: { units: 200 } });
    expect(r).toMatchObject({ closingUnits: 50, overAbsorbed: -2000, marginal: 27_500, absorption: 24_500 });
  });

  it('opening stock brought in at its own rates', () => {
    // Opening 100 at 38 + 15. Sales 90,000 less selling 9,000, less 3,800 + 40,000 - 8,000 = 35,800: contribution 45,200.
    const r = bothProfits({ ...base, made: 1000, sold: 900, opening: { units: 100, variable: 38, fixedRate: 15 } });
    expect(r).toMatchObject({ contribution: 45_200, marginal: 20_200, absorption: 20_200 + 4000 - 1500 });
  });

  it('refuses sales of units that do not exist', () => {
    expect(() => bothProfits({ ...base, made: 100, sold: 120 })).toThrow(RangeError);
    expect(() => bothProfits({ ...base, made: 100, sold: 20, opening: { units: 50 } })).toThrow(RangeError);
  });
});

describe('cost, volume and profit', () => {
  it('ratio, break-even and target', () => {
    expect(pvRatio(200, 150)).toBe(25);
    expect(pvFromPeriods({ sales: 100_000, profit: 5000 }, { sales: 140_000, profit: 17_000 })).toBe(30);
    expect(unitsFor(60_000, 50)).toBe(1200);
    expect(unitsFor(60_000, 50, 20_000)).toBe(1600);
    expect(salesFor(60_000, 25)).toBe(240_000);
    expect(salesFor(60_000, 25, 20_000)).toBe(320_000);
    expect(() => pvFromPeriods({ sales: 1, profit: 1 }, { sales: 1, profit: 2 })).toThrow(RangeError);
    expect(() => unitsFor(100, 0)).toThrow(RangeError);
  });
});

describe('decisions', () => {
  it('gives a scarce resource to the best use first', () => {
    // Per hour: 60 / 3 = 20 and 50 / 2 = 25. 1,000 hours: 300 of the second take 600, 133 of the first take 399.
    expect(bestMix([{ contribution: 60, factor: 3, demand: 400 }, { contribution: 50, factor: 2, demand: 300 }], 1000)).toEqual([133, 300]);
    // 100 of the first are promised: 300 hours. The second gets 600 of the other 700, and 33 more of the first fit.
    expect(bestMix([{ contribution: 60, factor: 3, demand: 400, promised: 100 }, { contribution: 50, factor: 2, demand: 300 }], 1000)).toEqual([133, 300]);
    expect(bestMix([{ contribution: 10, factor: 3, demand: 400, promised: 100 }, { contribution: 50, factor: 2, demand: 900 }], 1000)).toEqual([100, 350]);
    expect(() => bestMix([{ contribution: 1, factor: 5, demand: 10, promised: 10 }], 40)).toThrow(RangeError);
  });
  it('indifference point', () => {
    expect(indifferencePoint({ fixed: 20_000, variable: 9 }, { fixed: 50_000, variable: 4 })).toBe(6000);
    expect(() => indifferencePoint({ fixed: 20_000, variable: 4 }, { fixed: 50_000, variable: 9 })).toThrow(RangeError);
  });
});
