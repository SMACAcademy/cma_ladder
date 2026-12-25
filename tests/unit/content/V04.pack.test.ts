import { describe, expect, it } from 'vitest';
import { EXAMPLE, MONEY, pack } from '@/content/V/V04.pack';
import { templates } from '@/generators/V/V04';
import { packSuite } from './C01.suite';

describe('V04 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the freezer line agrees with a hand working', () => {
    expect(MONEY).toBeCloseTo(13.4, 9);
    expect(EXAMPLE.f).toEqual([0.882, 0.778, 0.686]);
    expect(EXAMPLE.sales).toEqual([93.6, 97.34, 101.24]);
    expect(EXAMPLE.costs).toEqual([59.4, 64.15, 69.28]);
    expect(EXAMPLE.cash).toEqual([34.2, 33.19, 31.95]);
    expect(EXAMPLE.flows).toEqual([29.94, 29.23, 28.37]);
    expect(EXAMPLE.stock).toEqual([-10, -0.5, -0.53, 11.03]);
    expect(EXAMPLE.pvFlows).toBeCloseTo(68.61, 9);
    expect(EXAMPLE.pvStock).toBeCloseTo(-3.29, 9);
    expect(EXAMPLE.npv).toBeCloseTo(5.32, 9);
    expect(EXAMPLE.shortCut).toBeCloseTo(30.5 * 2.577 - 60, 1);
  });

  it('hand-written figures hold', () => {
    expect(1000 / 1.05 ** 3).toBeCloseTo(863.84, 2);
    expect(1000 / 1.134 ** 3).toBeCloseTo(685.74, 2);
    expect(1000 / 1.05 ** 3 / 1.08 ** 3).toBeCloseTo(685.74, 2);
    expect(100 * 1.05 ** 11).toBeCloseTo(171.03, 2);
    expect(80 * 1.07 ** 11).toBeCloseTo(168.39, 2);
    expect(100 * 1.05 ** 12).toBeCloseTo(179.59, 2);
    expect(80 * 1.07 ** 12).toBeCloseTo(180.18, 2);
    expect(1.5 * 0.88 - 1.5 * 0.69).toBeCloseTo(0.285, 9);
    expect(5 * 0.88 - 5 * 0.69).toBeCloseTo(0.95, 9);
    expect(50 + 4 * 0.842 - 54 * 0.709).toBeCloseTo(15.082, 9);
    expect(50 + 4 * 0.842 - 50 * 0.709).toBeCloseTo(17.918, 9);
    expect(50 - 50 * 0.709).toBeCloseTo(14.55, 9);
    expect(1.08 * 1.1).toBeCloseTo(1.188, 9);
    expect(1 / 1.188 ** 2).toBeCloseTo(0.709, 3);
    expect(1.04 * 1.06 * 1.09).toBeCloseTo(1.2016, 4);
    expect(1e7 / 1.06 ** 2).toBeCloseTo(88_99_964, 0);
  });
});
