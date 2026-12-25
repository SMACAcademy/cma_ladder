import { describe, expect, it } from 'vitest';
import { twoSystems, type Month } from '@/engine/strategic/twoSystems';

const april: Month = { budgeted: 5000, made: 5400, sold: 4800, price: 400, actualPrice: 410, variableCost: 240, fixedRate: 100, fixedActual: 512_000 };
/** The profit from the accounts, with stock at standard cost and variances written off. */
const accounts = (m: Month) => {
  const marginal = m.sold * (m.actualPrice - m.variableCost) - m.fixedActual + (m.variable ?? 0);
  const costOfSales = m.sold * (m.variableCost + m.fixedRate);
  const underAbsorbed = m.fixedActual - m.made * m.fixedRate;
  return { marginal, absorption: m.sold * m.actualPrice - costOfSales - underAbsorbed + (m.variable ?? 0) };
};

describe('one month in two systems', () => {
  it('leads from the budget to the profit of the accounts in both', () => {
    for (const m of [april, { ...april, made: 4500, sold: 5200, variable: -7000 }, { ...april, made: 5000, sold: 5000 }]) {
      const x = twoSystems(m);
      expect({ marginal: x.marginal.profit, absorption: x.absorption.profit }).toEqual(accounts(m));
      expect(x.absorption.profit - x.marginal.profit).toBe(x.inStock);
    }
  });
  it('gives the lines of a month in which stock grows', () => {
    const x = twoSystems(april);
    expect([x.budget, x.salesPrice, x.expenditure]).toEqual([300_000, 48_000, -12_000]);
    expect(x.absorption).toEqual({ salesVolume: -12_000, fixedVolume: 40_000, profit: 364_000 });
    expect(x.marginal).toEqual({ salesVolume: -32_000, profit: 304_000 });
  });
  it('refuses units that make no sense', () => {
    expect(() => twoSystems({ ...april, budgeted: 0 })).toThrow(RangeError);
    expect(() => twoSystems({ ...april, made: -1 })).toThrow(RangeError);
  });
});
