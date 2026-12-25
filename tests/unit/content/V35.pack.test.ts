import { describe, expect, it } from 'vitest';
import { A, B, CLIENT, DOWN, IR, LEADS, M, PROOF, SORTINO, SPLIT_A, SPLIT_B, TE, pack } from '@/content/V/V35.pack';
import { templates } from '@/generators/V/V35';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

const r3 = (x: number) => Math.round(x * 1000) / 1000;

describe('V35 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the two funds agree with a hand working', () => {
    expect([A.sharpe, B.sharpe, M.sharpe].map(r3)).toEqual([0.4, 0.471, 0.438]);
    expect([A.treynor, B.treynor, M.treynor].map(r3)).toEqual([11.111, 8, 7]);
    expect([A.alpha, B.alpha, M.alpha].map(r3)).toEqual([3.7, 1, 0]);
    expect([A.m2, B.m2, M.m2].map(r3)).toEqual([12.4, 13.529, 13]);
    expect([SPLIT_A.market, SPLIT_A.spread, SPLIT_A.net].map(r3)).toEqual([6.3, 4.638, r3(3.7 - 4.6375)]);
    expect([SPLIT_B.market, SPLIT_B.spread, SPLIT_B.net].map(r3)).toEqual([7, 0.438, 0.563]);
  });

  it('five years of the manager, and the client', () => {
    expect(LEADS).toEqual([4, -2, 3, -2, 2]);
    expect(TE).toBeCloseTo(Math.sqrt(8), 9);
    expect(r3(IR)).toBe(0.354);
    expect(PROOF).toBeCloseTo(32, 9);
    expect(r3(DOWN)).toBe(5.367);
    expect(r3(SORTINO)).toBe(0.745);
    expect(r3(CLIENT)).toBe(r3(-100 / 19));
  });

  it('figures of cards, checks and hand-written questions hold', () => {
    expect(r3(3.7 / Math.sqrt(625 - 207.36))).toBe(0.181);
    expect(r3(0.12 * Math.sqrt(12))).toBe(0.416);
    expect((0.5 - 0.4) * 18).toBeCloseTo(1.8, 9);
    expect(0.5 * 18).toBe(9);
    expect(0.7 * -20 + 0.3 * 6).toBeCloseTo(-12.2, 9);
    expect(-12.2 + 14).toBeCloseTo(1.8, 9);
    expect(8.5 - (20 / 15) * 6).toBeCloseTo(0.5, 9);
    expect([(2 / 6) * 3, 3 / 6, 1.2 / 2].map(r3)).toEqual([1, 0.5, 0.6]);
  });

  it('no words of a drawing meet or are cut off', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(2);
    for (const svg of drawings) expect(clashes(svg)).toEqual([]);
  });
});
