import { describe, expect, it } from 'vitest';
import { BARS, BUSES, CASH, FIVE, LONG_RUN, RECEIPTS, SIX, STRING, WEEKS, pack } from '@/content/N/N09.pack';
import { templates } from '@/generators/N/N09';
import { packSuite } from './C01.suite';

const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('N09 topic pack', () => {
  packSuite(pack, templates, 20);

  it('jam: the five weeks, the long run and the losses, by hand', () => {
    expect(WEEKS.map((w) => [w.u, w.c, w.profit])).toEqual([[200, 40, 2500], [100, 50, -1500], [300, 50, 2500], [200, 40, 2500], [100, 50, -1500]]);
    expect(total(WEEKS.map((w) => w.profit)) / 5).toBe(900);
    expect(LONG_RUN).toBe(200 * 26 - 3500);
    expect(total(BARS.map((b) => b.chance))).toBeCloseTo(100, 9);
    expect(total(BARS.map((b) => b.profit * b.chance)) / 100).toBeCloseTo(1700, 9);
    expect(total(BARS.filter((b) => b.profit < 0).map((b) => b.chance))).toBeCloseTo(25, 9);
    const spread = Math.sqrt(total(BARS.map((b) => (b.chance * (b.profit - 1700) ** 2) / 100)));
    expect([Math.round(spread), Math.round(spread / 10), Math.round(spread / 20)]).toEqual([2112, 211, 106]);
  });

  it('garage, stage, cash and the string of numbers', () => {
    expect(FIVE.map((d) => d.left)).toEqual([0, 2, 2, 0, 1]);
    expect(SIX.map((d) => d.left)).toEqual([0, 1, 0, 0, 0]);
    expect(total(BUSES)).toBe(total(FIVE.map((d) => d.done)) + 1);
    expect([25 * 400 + 5 * 300, 30 * 400 + 300]).toEqual([11500, 12300]);
    const ends = [10, 14].flatMap((b) => [10, 14].map((c) => 4 + Math.max(b, c) + 3));
    expect([total(ends) / 4, 4 + 12 + 3]).toEqual([20, 19]);
    expect(RECEIPTS).toEqual([260000, 210000, 210000]);
    // 50 + 260 − 300 = 10, so 20 are borrowed; 30 + 210 − 240 − 0.2, so 30.2 more; 30 + 210 − 190 − 0.502 = 49.498, so 19.498 go back.
    expect(CASH.map((m) => Math.round(m.loan))).toEqual([20000, 50200, 30702]);
    expect(CASH.map((m) => Math.round(m.interest))).toEqual([0, 200, 502]);
    expect(STRING).toEqual([6, 1, 8, 11]);
  });
});
