import { describe, expect, it } from 'vitest';
import { CASH, FACTORS, FLOWS, NPV, SALE, STOCK, STOCK_COST, TAXES, TRUCK, pack } from '@/content/V/V01.pack';
import { templates } from '@/generators/V/V01';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V01 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the umbrella machine agrees with a hand working', () => {
    expect(FACTORS).toEqual([0.909, 0.826, 0.751]);
    expect(STOCK).toEqual([-400, -200, 120, 480]);
    expect(CASH).toEqual([500, 900, 660]);
    expect(TAXES).toEqual([25, 125, 65]);
    expect(SALE).toBe(75);
    expect(FLOWS).toEqual([-1600, 275, 895, 1150]);
    expect(NPV).toBe(Math.round((275 * 0.909 + 895 * 0.826 + 1150 * 0.751 - 1600) * 1000));
    expect(NPV).toBe(252_895);
    expect(STOCK_COST).toBe(122_200);
  });

  it('cards and hand-written figures hold', () => {
    expect(20 - 25 * 0.5).toBe(7.5);
    expect(TRUCK).toBe(27_40_000);
    expect(120_000 * (0.893 + 0.797) - 120_000 * (0.797 + 0.712)).toBeCloseTo(21_720, 6);
    expect(120_000 * (0.893 - 0.797)).toBeCloseTo(11_520, 6);
    const npv = (flow: number) => Math.round(flow * 3.037 - 430_000);
    expect(npv(160_000 * 0.7 + 100_000 * 0.3)).toBe(1_254);
    expect(npv(160_000 * 0.7 + 150_000 * 0.3)).toBe(46_809);
    expect(npv(160_000 * 0.7)).toBe(-89_856);
    expect(npv(60_000 * 0.7)).toBe(-302_446);
    expect(1_254 / 3.037 / 0.7).toBeCloseTo(590, 0);
    expect((1_160_000 - 500_000 - 50_000 * 0.7) / 500_000).toBeCloseTo(1.25, 9);
    expect(240_000 / 0.7).toBeCloseTo(342_857, 0);
    expect(100 - 20 - 32 - 9.6).toBeCloseTo(38.4, 9);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
