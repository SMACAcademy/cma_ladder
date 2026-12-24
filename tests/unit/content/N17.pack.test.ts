import { describe, expect, it } from 'vitest';
import { AGE, ERRORS_A, ERRORS_B, FITTED, HOURS, OUTPUTS, PARTS, PLANE, QUICK, RESIDUALS, SHARE, SLOW, SUMS, WEIGHTS, pack } from '@/content/N/N17.pack';
import { templates } from '@/generators/N/N17';
import { packSuite } from './C01.suite';

const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('N17 topic pack', () => {
  packSuite(pack, templates, 20);

  it('repair jobs: sums, slopes and fit by hand', () => {
    expect([total(AGE) / 6, total(PARTS) / 6, total(HOURS) / 6]).toEqual([6, 3, 62]);
    expect(SUMS).toEqual({ s11: 42, s22: 10, s12: 15, s1y: 270, s2y: 115 });
    expect([(10 * 270 - 15 * 115) / 195, (42 * 115 - 15 * 270) / 195]).toEqual([5, 4]);
    expect(PLANE).toEqual({ b0: 20, b1: 5, b2: 4 });
    expect(FITTED).toEqual([34, 52, 53, 75, 72, 86]);
    expect(RESIDUALS).toEqual([3, -6, 3, 3, -6, 3]);
    expect([SHARE.left, SHARE.total]).toEqual([108, 1918]);
    expect(270 / 42).toBeCloseTo(6.43, 2);
  });

  it('smoothing, flowers and the two industries', () => {
    expect(QUICK.slice(3)).toEqual([120, 130, 135, 137.5, 138.75]);
    expect(SLOW.slice(3).map((x) => Math.round(x * 100) / 100)).toEqual([108, 114.4, 119.52, 123.62, 126.89]);
    expect(WEIGHTS.weights.map((w) => Math.round(w * 10000) / 100)).toEqual([40, 24, 14.4, 8.64]);
    expect(total(WEIGHTS.weights) + WEIGHTS.start).toBeCloseTo(1, 12);
    const [up, down] = [(e: number[]) => total(e.filter((x) => x > 0)), (e: number[]) => -total(e.filter((x) => x < 0))];
    expect([up(ERRORS_A), down(ERRORS_A), up(ERRORS_B), down(ERRORS_B)]).toEqual([18, 6, 1, 29]);
    expect([18 * 70 + 6 * 30, 70 + 29 * 30, 18 * 20 + 6 * 30, 20 + 29 * 30]).toEqual([1440, 940, 540, 890]);
    expect(OUTPUTS).toEqual([200, 300]);
    expect([200 - 20 - 90, 300 - 40 - 120]).toEqual([90, 140]);
  });
});
