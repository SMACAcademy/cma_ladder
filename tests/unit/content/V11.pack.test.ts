import { describe, expect, it } from 'vitest';
import { BEST, CRITICAL, MEAN, NPV, PLAN, TAXED, WORST, pack } from '@/content/V/V11.pack';
import { internalRate } from '@/engine/finance/investment';
import { marginOf, planNpv } from '@/engine/investment/sensitivity';
import { templates } from '@/generators/V/V11';
import { packSuite } from './C01.suite';

describe('V11 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the kettle plan agrees with a hand working', () => {
    expect(NPV).toBeCloseTo(13.73, 8);
    expect(marginOf(PLAN, 'price')).toBeCloseTo(3.62, 2);
    expect(marginOf(PLAN, 'units')).toBeCloseTo(9.05, 2);
    expect(marginOf(PLAN, 'variable')).toBeCloseTo(6.04, 2);
    expect(CRITICAL.price).toBeCloseTo(120 + (100 / 3.791 + 10) * 2, 6);
    expect(CRITICAL.price).toBeCloseTo(192.76, 2);
    expect(CRITICAL.units).toBeGreaterThan(45_465);
    expect(CRITICAL.units).toBeLessThan(45_475);
    expect(internalRate(100, [30, 30, 30, 30, 30])!).toBeCloseTo(15.24, 2);
    expect(4 + (100 / 30 - 3.17) / (3.791 - 3.17)).toBeCloseTo(4.26, 2);
    expect(30 * 3.791 * 0.909 - 100).toBeCloseTo(3.38, 2);
  });

  it('tax and cases agree with a hand working', () => {
    expect(planNpv(TAXED)).toBeCloseTo(27.5 * 3.791 - 100, 8);
    expect(planNpv(TAXED)).toBeCloseTo(4.25, 2);
    expect(marginOf(TAXED, 'price')).toBeCloseTo(1.5, 2);
    expect(marginOf(TAXED, 'outlay')).toBeCloseTo(5.25, 2);
    expect([WORST, BEST, MEAN].map((x) => Math.round(x * 100) / 100)).toEqual([-31.45, 31.93, 6.98]);
    expect(13.73 / 37.91).toBeCloseTo(0.3622, 4);
  });

  it('hand-written figures hold', () => {
    expect(13.73 / (22.5 * 3.791)).toBeCloseTo(0.161, 3);
    expect(6 / 48).toBe(0.125);
    expect((100 * 13.73) / 113.73).toBeCloseTo(12.07, 2);
    expect(46 * 0.909 - 40).toBeCloseTo(1.81, 2);
    expect(7 / 35).toBe(0.2);
    expect(200 * 0.9 * 1.25 - 150 - 70).toBeCloseTo(5, 10);
  });
});
