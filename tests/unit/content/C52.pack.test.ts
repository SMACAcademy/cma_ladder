import { describe, expect, it } from 'vitest';
import { LOSS, PRIOR, TURN, VALUES, WORTH, pack } from '@/content/C/C52.pack';
import { templates } from '@/generators/C/C52';
import { packSuite } from './C01.suite';

describe('C52 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    // Prior 0.4 + 0.15. Now 11 - 6.3; good 16 - 2.8; bad 6 - 9.8; test 6.6 - 1.2.
    expect(PRIOR).toBe(0.55);
    expect(VALUES).toEqual({ now: 4.7, good: 13.2, bad: -3.8, circle: 6.6, test: 5.4, perfect: 11 });
    expect(WORTH).toEqual({ test: 1.9, perfect: 6.3 });
    // The test plan loses when it goes badly (0.5) and when the launch fails after all (0.5 x 0.2).
    expect(LOSS).toEqual({ now: 0.45, test: 0.6 });
    expect(TURN).toBeCloseTo(14 / 34, 12);
    const text = JSON.stringify(pack.lesson);
    for (const s of ['probability of success is 0.5 × 0.8 + 0.5 × 0.3 = **0.55**', '₹ 6.6 lakh − ₹ 4.7 lakh = **₹ 1.9 lakh**', 'worth 11 − 4.7 = ₹ 6.3 lakh', 'in 60% of cases', 'probability of 45%']) expect(text).toContain(s);
  });

  it('the lamp with two chances holds', () => {
    const paths = [4000, 7000].flatMap((u, i) => [300, 400].map((c, j) => ({ p: [0.4, 0.6][i]! * [0.7, 0.3][j]!, x: u * (500 - c) - 7_50_000 })));
    expect(paths.map((x) => x.x)).toEqual([50_000, -3_50_000, 6_50_000, -50_000]);
    expect(paths.map((x) => Math.round(x.p * 100))).toEqual([28, 12, 42, 18]);
    expect(paths.reduce((a, x) => a + x.p * x.x, 0)).toBeCloseTo(2_36_000, 6);
    // The card on independent chances uses the same lamp.
    expect((0.4 * 4000 + 0.6 * 7000) * (500 - (0.7 * 300 + 0.3 * 400))).toBeCloseTo(9_86_000, 6);
  });

  it('hand-written figures hold', () => {
    expect(0.8 * 0.5 * 0.9 * 30 - 4).toBeCloseTo(6.8, 9);
    expect(0.5 * (36 - 8) + 0.5 * 15 - 10).toBe(11.5);
    expect(0.5 * (36 - 8) + 0.5 * (18 - 8) - 10).toBe(9);
    expect(0.5 * 22 + 0.5 * 15 - 10).toBe(8.5);
    expect(0.85 * 6 - 0.15).toBeCloseTo(4.95, 9);
    expect(0.7 * 10 - 0.3 * 2).toBeCloseTo(6.4, 9);
  });
});
