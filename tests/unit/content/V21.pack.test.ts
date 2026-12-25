import { describe, expect, it } from 'vitest';
import { AT_12, CALL, CURRENT, FINAL, FORWARD, PRICE, QUOTE, REALISED, SHORT, YIELD, pack } from '@/content/V/V21.pack';
import { templates } from '@/generators/V/V21';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const pv = (flows: readonly number[], r: number) => flows.reduce((s, x, i) => s + x / (1 + r) ** (i + 1), 0);

describe('V21 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the bond of the flour mill agrees with a hand working', () => {
    const flows = [80, 80, 80, 80, 1080];
    expect(PRICE).toBeCloseTo(80 * 3.791 + 621, 6);
    expect(Math.abs(PRICE - pv(flows, 0.1))).toBeLessThan(0.5);
    expect(AT_12).toBeCloseTo(80 * 3.605 + 567, 6);
    expect(YIELD).toBeCloseTo(10.995, 2);
    expect(Math.abs(pv(flows, YIELD / 100) - QUOTE)).toBeLessThan(2);
    expect(SHORT).toBeCloseTo((102 / 945) * 100, 9);
    expect(CURRENT).toBeCloseTo(8.99, 2);
    expect(FINAL).toBeCloseTo(80 * (1.06 ** 4 + 1.06 ** 3 + 1.06 ** 2 + 1.06 + 1) + 1000, 6);
    expect(QUOTE * (1 + REALISED / 100) ** 5).toBeCloseTo(FINAL, 6);
    expect(REALISED).toBeCloseTo(10.27, 2);
    expect(CALL[0]).toBeCloseTo((65 / 1045) * 100, 9);
    expect(CALL[1]).toBeCloseTo((68 / 1030) * 100, 9);
    expect(1.07 * (1 + FORWARD / 100)).toBeCloseTo(1.08 ** 2, 9);
  });

  it('figures of the drawing, the checks and the hand-written questions hold', () => {
    const ten = (c: number) => pv([...Array.from({ length: 9 }, () => c), 1000 + c], 0.1);
    expect(ten(120)).toBeCloseTo(1123, 0);
    expect(ten(80)).toBeCloseTo(877, 0);
    expect(80 / 1.07 + 1080 / 1.08 ** 2).toBeCloseTo(1000.69, 2);
    const f = [0.893, 0.797, 0.712, 0.636];
    const at = (x: number[]) => x.reduce((s, v, i) => s + v * f[i]!, 0);
    expect(at([100, 600, 50, 550])).toBeCloseTo(952.9, 6);
    expect(at([100, 600, 100, 600])).toBeCloseTo(1020.3, 6);
    expect(at([100, 100, 100, 1100])).toBeCloseTo(939.8, 6);
    const root = (x: number) => (Math.sqrt(Math.sqrt(x / 6830)) - 1) * 100;
    expect(root(10_000 - 634)).toBeCloseTo(8.2, 1);
    expect(root(10_000)).toBeCloseTo(10, 1);
    expect(root(8_000)).toBeCloseTo(4.0, 1);
    expect(((9366 - 6830) / 6830 / 4) * 100).toBeCloseTo(9.3, 1);
    expect(110 * 4.623 + 630 - 1050).toBeCloseTo(88.53, 6);
    expect(30 * 4.623).toBeCloseTo(138.69, 6);
    expect(295_200 + (300_000 * 0.045 * 80) / 180).toBe(301_200);
    expect((1.075 ** 2 / 1.08 - 1) * 100).toBeCloseTo(7.0, 2);
    // Advice scenes: a call in a year, a swap of bonds at like yields, and lending year by year.
    expect((1020 + 120) / 1130 - 1).toBeLessThan(0.01);
    expect((1.08 ** 5 / 1.09) ** 0.25).toBeCloseTo(1.0775, 4);
    expect(pv([100, 100, 100, 100, 100, 1100], 0.07)).toBeCloseTo(1143, 0);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
