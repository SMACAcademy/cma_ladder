import { describe, expect, it } from 'vitest';
import { CROSS, ENDS, MONEY, SINGAPORE, pack } from '@/content/R/R14.pack';
import { templates } from '@/generators/R/R14';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r4 = (x: number) => Math.round(x * 1e4 + 1e-6) / 1e4;

describe('R14 topic pack', () => {
  packSuite(pack, templates, 20);

  it('both cross quotations agree with a hand working', () => {
    expect([r4(CROSS.bid), r4(CROSS.ask)]).toEqual([121.44, 121.7102]);
    expect([r4(SINGAPORE.bid), r4(SINGAPORE.ask)]).toEqual([71.1799, 71.3953]);
    expect(100_000 * 122.15 - 100_000 * 1.3215 * 92.1).toBeCloseTo(43_985, 6);
  });

  it('the round of the example, step by step', () => {
    const usd = MONEY / 92.1;
    const gbp = usd / 1.3215;
    expect([usd, gbp].map((x) => Math.round(x * 100) / 100)).toEqual([54_288.82, 41_081.21]);
    expect(Math.round(gbp * 122)).toBe(50_11_907);
    expect(Math.round(ENDS.third)).toBe(50_11_907);
    expect(Math.round(ENDS.direct)).toBe(49_70_937);
    expect(Math.round((MONEY / 122.15) * 1.32 * 92)).toBe(49_70_937);
    expect(6_000 / (ENDS.third / MONEY - 1)).toBeGreaterThan(25_19_000);
    expect(6_000 / (ENDS.third / MONEY - 1)).toBeLessThan(25_20_000);
  });

  it('figures of checks and hand-written questions hold', () => {
    expect([90 / 0.802, 90 / 0.8, 90.2 / 0.8].map(r4)).toEqual([112.2195, 112.5, 112.75]);
    expect(0.96 * (90 / 0.8)).toBeCloseTo(108, 9);
    expect([(29_60_000 / 148) * 92.6, (29_60_000 / 148.5) * 92.6, (29_60_000 / 148) * 92.4, (29_60_000 / 148.5) * 92.4].map(Math.round)).toEqual([18_52_000, 18_45_764, 18_48_000, 18_41_778]);
    expect([(1_03_00_000 / 103) * 1.15 * 90, (1_03_00_000 / 90.1 / 1.151) * 102.9, (1_03_00_000 / 103) * 1.151 * 90.1, (1_03_00_000 / 102.9) * 1.15 * 90].map(Math.round)).toEqual([1_03_50_000, 1_02_20_037, 1_03_70_510, 1_03_60_058]);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
