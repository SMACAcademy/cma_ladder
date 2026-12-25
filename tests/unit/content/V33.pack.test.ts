import { describe, expect, it } from 'vitest';
import { BARS, splitBars } from '@/content/V/V33.drawing';
import { BEST, COUNTS, FREE, FUND, INDEX_VARIANCE, LINK, MIX, SHARES, YEAR, pack } from '@/content/V/V33.pack';
import { templates } from '@/generators/V/V33';
import { packSuite } from './C01.suite';
import { crossings } from './V32.kit';

describe('V33 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the worked example: ranking, cut-off rate, weights, return and risk', () => {
    expect(BEST.ranked.map((r) => [r.index, r.ratio, r.cut])).toEqual([[0, 12, 6], [1, 10, 9], [2, 8, 8.8]]);
    expect(BEST).toMatchObject({ cutOff: 9, taken: 2, weights: [0.6, 0.4, 0] });
    expect(MIX).toMatchObject({ beta: 0.9, market: 324, own: 60, total: 384 });
    expect(Math.sqrt(384)).toBeCloseTo(19.6, 1);
    expect(FREE + 0.6 * SHARES[0]!.excess + 0.4 * SHARES[1]!.excess).toBeCloseTo(15.6, 9);
    expect(LINK).toBe(300);
    const table = pack.lesson.find((b) => b.type === 'example')!;
    const rows = table.type === 'example' ? table.table!.rows : [];
    rows.forEach((r, i) => expect([r[1], r[2], r[3]]).toEqual([`${FREE + SHARES[i]!.excess}%`, String(SHARES[i]!.beta), String(SHARES[i]!.own)]));
  });

  it('counts, the arbitrage and the year with surprises', () => {
    expect(COUNTS).toEqual({ index: 302, pairs: 5150 });
    expect(FUND).toEqual({ need: 13.5, offers: 14.5, x: 11, y: 9 });
    expect(1_45_000 - (12_00_000 * 0.11 + 5_00_000 * 0.09 - 7_00_000 * 0.06)).toBeCloseTo(10_000, 6);
    expect(YEAR).toBeCloseTo(14.3, 9);
  });

  it('hand-written figures hold', () => {
    const c = (400 * 0.21) / (1 + 400 * 0.02);
    expect(c).toBeCloseTo(9.33, 2);
    expect((0.01 * (12 - c)) / (0.01 * (12 - c) + 0.01 * (10 - c))).toBeCloseTo(0.8, 9);
    expect(8).toBeLessThan(c);
    expect(2 * 12 - 6).toBe(18);
    expect(6 + 0.6 * 3 + 0.5 * 4).toBeCloseTo(9.8, 9);
    expect(1.1 * 6 + 0.5 * 2 + 0.4 * 3).toBeCloseTo(8.8, 9);
  });

  it('the drawing: bars as in the lesson, and no word is touched or cut off', () => {
    expect(BARS.map((b) => [b.market, b.own])).toEqual([[0.25 * INDEX_VARIANCE, 100], [2.25 * INDEX_VARIANCE, 150], [MIX.market, MIX.own], [INDEX_VARIANCE, 0]]);
    expect(crossings(splitBars)).toEqual([]);
  });
});
