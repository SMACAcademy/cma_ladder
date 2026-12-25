import { describe, expect, it } from 'vitest';
import { AS_SHARES, BREAK_EVEN, BY_BOTH, BY_LINE, CONVEXITY, DURATION, FORCE, MODIFIED, OVER, PLAIN, PRICE, RATIO, TRUTH, VALUES, WEIGHTED, pack } from '@/content/V/V22.pack';
import { templates } from '@/generators/V/V22';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const pv = (flows: readonly number[], r: number) => flows.reduce((s, x, i) => s + x / (1 + r) ** (i + 1), 0);

describe('V22 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the bond of the woollen mill agrees with a hand working', () => {
    expect(VALUES.map((x) => Math.round(x * 100) / 100)).toEqual([81.81, 74.34, 67.59, 744.47]);
    expect(PRICE).toBeCloseTo(968.21, 6);
    expect(WEIGHTED).toBeCloseTo(81.81 + 148.68 + 202.77 + 2977.88, 6);
    expect(DURATION).toBeCloseTo(3.523, 3);
    expect(MODIFIED).toBeCloseTo(3.203, 3);
    expect(CONVEXITY).toBeCloseTo((163.62 + 446.04 + 811.08 + 14889.4) / 968.21 / 1.21, 6);
    expect(BY_LINE).toBeCloseTo(-6.406, 3);
    expect(BY_BOTH).toBeCloseTo(-6.406 + 0.5 * CONVEXITY * 0.04, 3);
    const flows = [90, 90, 90, 1090];
    expect(TRUTH).toBeCloseTo((pv(flows, 0.12) / pv(flows, 0.1) - 1) * 100, 9);
    expect(Math.abs(BY_BOTH - TRUTH)).toBeLessThan(0.02);
  });

  it('the convertible of the cycle maker agrees with a hand working', () => {
    expect([RATIO, AS_SHARES]).toEqual([8, 880]);
    expect(PLAIN).toBeCloseTo(848.46, 6);
    expect(OVER[0]).toBeCloseTo(13.6, 1);
    expect(OVER[1]).toBeCloseTo(17.9, 1);
    expect(BREAK_EVEN).toBeCloseTo(3, 9);
    expect(FORCE).toEqual([131.25, 157.5]);
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect(6 * 2 + 0.5 * 50 * 0.02 ** 2 * 100).toBeCloseTo(13, 9);
    expect(8 * 128).toBeLessThan(1050);
    expect(1.09 * 5.535).toBeCloseTo(6.03, 2);
    expect((825 - 767) / (2 * 796 * 0.005)).toBeCloseTo(7.3, 1);
    expect(0.4 * 3 + 0.6 * 8).toBeCloseTo(6, 9);
    expect((1000 * 150 + 250 * 100) / 1250).toBe(140);
    expect([0.8 * 3 + 0.2 * 8, 0.8 * 2 + 0.2 * 7].map((x) => Math.round(x * 10) / 10)).toEqual([4, 3]);
    expect((220 / 1120) * 100).toBeCloseTo(19.6, 1);
    expect(((1120 - 960) / 1120) * 100).toBeCloseTo(14.3, 1);
    expect(1200 - 20 * 52 - 2.5 * (80 - 20 * 2)).toBe(60);
    // The advice scenes: a deep fall to the plain bond, and a call that came too early.
    expect((1480 - 820) / 1480).toBeCloseTo(0.446, 3);
    expect(1060 * 0.95).toBe(1007);
    // A match by duration: six years at a yield that gives a duration of five holds its final sum.
    const c = 0.1;
    const flows = [c, c, c, c, c, 1 + c];
    const d = (y: number) => flows.reduce((s, x, i) => s + ((i + 1) * x) / (1 + y) ** (i + 1), 0) / pv(flows, y);
    expect(d(0.08)).toBeGreaterThan(4.7);
    const end = (y: number) => pv(flows, y) * (1 + y) ** d(0.08);
    expect(end(0.07)).toBeGreaterThanOrEqual(end(0.08));
    expect(end(0.09)).toBeGreaterThanOrEqual(end(0.08));
  });

  it('half-yearly figures become yearly ones by 2 and by 4', () => {
    const price = (y: number) => Array.from({ length: 8 }, (_, i) => (40 + (i === 7 ? 1000 : 0)) / (1 + y / 2) ** (i + 1)).reduce((a, b) => a + b, 0);
    const v = Array.from({ length: 8 }, (_, i) => (40 + (i === 7 ? 1000 : 0)) / 1.05 ** (i + 1));
    const weigh = (w: (t: number) => number) => v.reduce((s, x, i) => s + x * w(i + 1), 0) / price(0.1);
    const h = 0.0005;
    expect((price(0.1 - h) - price(0.1 + h)) / (2 * h * price(0.1))).toBeCloseTo(weigh((t) => t) / 1.05 / 2, 3);
    expect((price(0.1 - h) + price(0.1 + h) - 2 * price(0.1)) / (h * h * price(0.1))).toBeCloseTo(weigh((t) => t * (t + 1)) / 1.05 ** 2 / 4, 2);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
