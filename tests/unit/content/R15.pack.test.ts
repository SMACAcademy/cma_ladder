import { describe, expect, it } from 'vitest';
import { BAND, F2, F3, FAIR, GAINS, OPEN, pack } from '@/content/R/R15.pack';
import { templates } from '@/generators/R/R15';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r4 = (x: number) => Math.round(x * 1e4 + 1e-6) / 1e4;

describe('R15 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the card of the bank, worked by hand', () => {
    expect([F2.bid, F2.ask, F3.bid, F3.ask].map(r4)).toEqual([92.6, 92.73, 92.91, 93.06]);
    expect([OPEN.sells, OPEN.buys].map(r4)).toEqual([92.6, 93.06]);
    expect(r4(92.1 + (6300 + 9600) / 2 / 1e4)).toBe(92.895);
    expect(50_000 * 92.91).toBeCloseTo(46_45_500, 6);
    expect(Math.round((0.91 / 92) * 4 * 1e4) / 100).toBe(3.96);
  });

  it('fair rates, both directions and the range', () => {
    expect([FAIR.quarter, FAIR.year, FAIR.three].map(r4)).toEqual([92.9109, 95.5385, 103.0289]);
    expect([GAINS.home, GAINS.abroad].map(Math.round)).toEqual([68_800, 76_800]);
    expect([1_04_000 * 96.2, 92_00_000 * 1.08, 1_04_000 * 94.8].map(Math.round)).toEqual([1_00_04_800, 99_36_000, 98_59_200]);
    expect([BAND.high, BAND.low].map(r4)).toEqual([95.9965, 95.1724]);
  });

  it('figures of checks and hand-written questions hold', () => {
    expect([1.32 - 0.0048, 1.3215 - 0.0042, 1.32 + 0.0048, 1.3215 + 0.0042].map(r4)).toEqual([1.3152, 1.3173, 1.3248, 1.3257]);
    expect([90 * 1.08, 1.04 * 92, (90 * 1.08) / 1.04].map((x) => Math.round(x * 100) / 100)).toEqual([97.2, 95.68, 93.46]);
    expect([104.8, 104.55, 104.75, 103.6].map((x) => Math.round(x * 10_000))).toEqual([10_48_000, 10_45_500, 10_47_500, 10_36_000]);
    expect(Math.round(((1.02 * 91.8) / 90 - 1) * 2 * 1e4) / 100).toBe(8.08);
    expect([1.08, 1.09, 1.07].map((h) => Math.round(100 * (h / 1.02) ** 2 * 100) / 100)).toEqual([112.11, 114.2, 110.04]);
  });

  it('the drawing has no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings.length).toBe(1);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
