import { describe, expect, it } from 'vitest';
import { ALL, BOND, FAIR, FALLS, LAG_CASH, POINT, ROLL_A, ROLL_B, ROLL_INDEX, WORTHS, pack } from '@/content/V/V26.pack';
import { templates } from '@/generators/V/V26';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const root = (x: number, n: number) => Math.round((Math.exp(Math.log(x) / n) - 1) * 10_000) / 100;
const two = (xs: readonly number[]) => xs.map((x) => Math.round(x * 100) / 100);

describe('V26 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the two schemes agree with a hand working', () => {
    expect(two(POINT)).toEqual([root(1.76, 5), root(1.68, 5)]);
    expect(two(ROLL_A)).toEqual([root(28 / 20, 3), root(31.4 / 22.4, 3), root(35.2 / 25, 3)]);
    expect(two(ROLL_B)).toEqual([root(26 / 20, 3), root(39 / 28, 3), root(35.2 / 21, 3)]);
    // A leads in every period, B not in the first.
    ROLL_INDEX.forEach((x, i) => { expect(ROLL_A[i]!).toBeGreaterThan(x); expect(ROLL_B[i]! > x).toBe(i > 0); });
    expect(two(FALLS)).toEqual([0, 25]);
  });

  it('the evening valuation and the lag agree with a hand working', () => {
    expect(FAIR).toBeCloseTo(((64 + 44) / 2) * 0.9, 9);
    expect(BOND).toBeCloseTo(493, 9);
    expect(two(WORTHS)).toEqual([1200, 380, 145.8, 493]);
    expect(ALL).toBeCloseTo(2218.8, 6);
    expect(LAG_CASH).toBeCloseTo(0.16, 9);
    expect(14 - 0.3 - 0.16 - 0.08).toBeCloseTo(13.46, 9);
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect((1 / 0.6 - 1) * 100).toBeCloseTo(66.7, 1);
    expect(0.9 / 0.05).toBeCloseTo(18, 9);
    expect(0.1 * Math.sqrt(12)).toBeCloseTo(0.35, 2);
    expect(9.8 + 2.1 - 11.2).toBeCloseTo(0.7, 9);
    expect(100 * 0.7 * 1.4).toBeCloseTo(98, 9);
    expect((1 / 0.7 - 1) * 100).toBeCloseTo(42.9, 1);
    expect([0.9 + 6 * 0.2, 1.4 + 0.2, 0.9 + 3 * 0.2, 1.4 + 0.1].map((x) => Math.round(x * 10) / 10)).toEqual([2.1, 1.6, 1.5, 1.5]);
    expect((50 / 2) * 0.9).toBe(22.5);
    // Assets fall by 16.4%, and the profit by 46.9%: 800 crore at 1% with costs of 5.2 crore.
    expect(1 - 0.88 * 0.95).toBeCloseTo(0.164, 9);
    expect(1 - (6.688 - 5.2) / 2.8).toBeCloseTo(0.469, 3);
  });

  it('no words of a drawing meet or are cut off', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
