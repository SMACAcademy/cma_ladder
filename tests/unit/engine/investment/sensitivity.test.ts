import { describe, expect, it } from 'vitest';
import { expectedNpv, extraUnits, lastTaxRate, marginOf, planNpv, valueBehind, workingCapitalMargin, type Factor, type Plan } from '@/engine/investment/sensitivity';

const plain: Plan = { outlay: 100, sales: 90, variable: 40, fixed: 15, annuity: 3.791 };
const taxed: Plan = { ...plain, taxPct: 30, years: 5 };
const FACTORS: Factor[] = ['price', 'units', 'variable', 'fixed', 'outlay'];
const HURTS = { price: -1, units: -1, variable: 1, fixed: 1, outlay: 1 };

describe('sensitivity of an NPV', () => {
  it('works the NPV of a plan by hand', () => {
    expect(planNpv(plain)).toBeCloseTo(35 * 3.791 - 100, 10);
    // Tax on 35 − 20 = 15 is 4.5.
    expect(planNpv(taxed)).toBeCloseTo((35 - 4.5) * 3.791 - 100, 10);
  });

  it.each([['without tax', plain], ['with tax', taxed]] as const)('a change by the margin brings the NPV to nil %s', (_, p) => {
    for (const f of FACTORS) expect(planNpv(p, { [f]: HURTS[f] * marginOf(p, f) }), f).toBeCloseTo(0, 9);
  });

  it('units move contribution only, and the item with more money behind it has the smaller margin', () => {
    expect(valueBehind(plain, 'units')).toBeCloseTo(valueBehind(plain, 'price') - valueBehind(plain, 'variable'), 10);
    expect(marginOf(plain, 'price')).toBeLessThan(marginOf(plain, 'units'));
  });

  it('two changes at once are not the sum of the two', () => {
    const base = planNpv(plain);
    const both = planNpv(plain, { price: -10, units: 20 });
    expect(both - base).toBeCloseTo((90 * 0.9 * 1.2 - 40 * 1.2 - 50) * 3.791, 9);
    expect(both - base).not.toBeCloseTo(planNpv(plain, { price: -10 }) + planNpv(plain, { units: 20 }) - 2 * base, 3);
  });

  it('finds the tax rate that takes the whole NPV', () => {
    const t = lastTaxRate({ ...plain, years: 5 });
    expect(planNpv({ ...plain, taxPct: t, years: 5 })).toBeCloseTo(0, 9);
  });

  it('working capital comes back, so a large rise can be borne', () => {
    expect(workingCapitalMargin(5, 20, 0.6)).toBeCloseTo(62.5, 10);
  });

  it('units after a price cut, and an average of cases', () => {
    // 100 units at 5 each give 500; at 4 each it takes 125.
    expect(extraUnits(100, 500, 4)).toBeCloseTo(25, 10);
    expect(expectedNpv([{ chance: 20, npv: -10 }, { chance: 50, npv: 8 }, { chance: 30, npv: 20 }])).toBeCloseTo(8, 10);
  });

  it('refuses a taxed plan without its years', () => {
    expect(() => planNpv({ ...plain, taxPct: 30 })).toThrow(RangeError);
  });
});
