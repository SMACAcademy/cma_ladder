import { describe, expect, it } from 'vitest';
import { CROSS, ENDS, FACTORS, IRRS, MIRRS, MODIFIED, NPVS, QUICK, SLOW, pack } from '@/content/V/V02.pack';
import { templates } from '@/generators/V/V02';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const pv = (f: readonly number[], r: number) => f.reduce((s, x, i) => s + x / (1 + r) ** i, 0);

describe('V02 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the terrace agrees with a hand working', () => {
    expect(FACTORS).toEqual([0.909, 0.826, 0.751]);
    expect(NPVS).toEqual([207.8, 322.5]);
    expect(IRRS[0]).toBeCloseTo(24.9, 1);
    expect(IRRS[1]).toBeCloseTo(22.5, 1);
    expect(pv(QUICK, IRRS[0]! / 100)).toBeCloseTo(0, 4);
    expect(pv(SLOW, IRRS[1]! / 100)).toBeCloseTo(0, 4);
    expect(CROSS).toBeCloseTo((Math.sqrt(1000 / 700) - 1) * 100, 6);
    expect(ENDS[0]).toEqual([expect.closeTo(1608, 6), expect.closeTo(1761, 6)]);
    expect(ENDS[1]).toEqual([1950, 1856.25]);
    expect(MIRRS[0]).toBeCloseTo((Math.cbrt(1.608) - 1) * 100, 6);
    expect(MIRRS[1]).toBeCloseTo((Math.cbrt(1.761) - 1) * 100, 6);
    expect(MODIFIED[0]).toBeCloseTo(464.45, 0);
    expect(MODIFIED[1]).toBeCloseTo(394, 0);
    expect(pv(QUICK, 0.15)).toBeLessThan(pv(SLOW, 0.15));
    expect(pv(QUICK, 0.21)).toBeGreaterThan(pv(SLOW, 0.21));
    expect(pv(SLOW, 0.21)).toBeGreaterThan(0);
  });

  it('cards and hand-written figures hold', () => {
    expect(pv([-1000, 2300, -1320], 0.1)).toBeCloseTo(0, 6);
    expect(pv([-1000, 2300, -1320], 0.2)).toBeCloseTo(0, 6);
    expect(pv([-1000, 2300, -1320], 0.15) * 1000).toBeCloseTo(1890, -1);
    expect(9.7 / 8).toBe(1.2125);
    expect([3 / 0.12 - 10, 3.6 / 0.12 - 16, 5.4 / 0.12 - 25].map((x) => Math.round(x * 10) / 10)).toEqual([15, 14, 20]);
    expect((5.4 - 3) / 15).toBeCloseTo(0.16, 9);
    expect((5.4 - 3.6) / 9).toBeCloseTo(0.2, 9);
    const end = 500_000 * 1.08 + 524_480;
    const root = (e: number, s: number) => (Math.cbrt(e / s) - 1) * 100;
    expect(root(end, 700_000)).toBeCloseTo(15.0, 1);
    expect(root(end, 724_000)).toBeCloseTo(13.7, 1);
    expect(((end / 700_000 - 1) / 3) * 100).toBeCloseTo(17.4, 1);
    expect(root(500_000 * 1.12 + 524_480, 700_000)).toBeCloseTo(15.7, 1);
    expect(515_000 * 0.797 - 400_000).toBeCloseTo(10_455, 6);
    expect(300_000 * 0.893 + 200_000 * 0.797 - 400_000).toBeCloseTo(27_300, 6);
    expect(500_000 * 0.797 - 400_000).toBeCloseTo(-1_500, 6);
    expect(515_000 / 1.05 ** 2 - 400_000).toBeCloseTo(67_120, 0);
    expect(pv([-2, 40, -44], 0.1)).toBeCloseTo(-2, 9);
    expect(pv([-2, 40, 44], 0.1)).toBeCloseTo(70.7, 1);
    expect(pv([10, -20, 15], 0.5)).toBeCloseTo(3.33, 2);
    expect(1.15 ** 3 * 0.751 * 10 - 10).toBeCloseTo(1.42, 2);
    // The advice scenes: 18% for six years, and the modified rate at 12%.
    const level = 0.18 / (1 - 1.18 ** -6);
    expect(((level * (1.12 ** 6 - 1)) / 0.12) ** (1 / 6)).toBeCloseTo(1.15, 2);
  });

  it('the oil pump has a rate near 17% and a very high one', () => {
    const f = [-2, 40, -44];
    expect(pv(f, 0.165) * pv(f, 0.17)).toBeLessThan(0);
    expect(pv(f, 17) * pv(f, 19)).toBeLessThan(0);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
