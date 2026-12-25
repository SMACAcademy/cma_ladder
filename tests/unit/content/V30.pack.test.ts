import { describe, expect, it } from 'vitest';
import { B, K, L, M, pack, PEOPLE } from '@/content/V/V30.pack';
import { templates } from '@/generators/V/V30';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V30 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the two shares and the bank agree with a hand working', () => {
    expect([M.w, M.ret, M.risk]).toEqual([expect.closeTo(0.6, 9), expect.closeTo(11, 9), expect.closeTo(15, 9)]);
    expect(K).toBeCloseTo(1 / 3, 9);
    expect([L.w, L.ret, L.risk]).toEqual([expect.closeTo(0.8, 9), expect.closeTo(10, 9), expect.closeTo(Math.sqrt(180), 9)]);
    expect([B.w, B.ret, B.risk]).toEqual([expect.closeTo(0.4, 9), expect.closeTo(12, 9), expect.closeTo(Math.sqrt(360), 9)]);
    expect(PEOPLE.map((p) => [p.y, p.e, p.risk, p.u].map((x) => Math.round(x * 1000) / 1000))).toEqual([[0.6, 9, 9, 7.5], [1.4, 13, 21, 9.5]]);
    expect(1800 / (3 * 900 - 8 * 112.5 + (8 * 225 - 3 * 112.5))).toBeCloseTo(0.552, 3);
    expect(3 / (0.6 * 225)).toBeCloseTo(8 / (0.4 * 900), 9);
  });

  it('checks, cards and hand-written figures hold', () => {
    expect(1.5 * 12 - 0.5 * 8).toBe(14);
    const y = (1.5 * B.risk) / 15;
    expect(y * 11 - (y - 1) * 8).toBeCloseTo(13.7, 1);
    expect(Math.sqrt(182.25 + 9)).toBeCloseTo(13.8, 1);
    expect(Math.sqrt(7.5 ** 2 + 15 ** 2)).toBeCloseTo(16.8, 1);
    expect([10 - 144 / 48, 13 - 324 / 48]).toEqual([7, 6.25]);
    expect(4 / L.risk).toBeCloseTo(0.3, 2);
    expect(6 + ((12 - 6) / 20) * 12).toBeCloseTo(9.6, 9);
    expect(15 * 0.24 + 0.4).toBeCloseTo(4, 9);
  });

  it('the rule with a risk aversion is the same rule as the one with a tolerance', () => {
    const [aversion, tolerance] = [4, 200 / 4];
    for (const [e, sd, rf] of [[12, 20, 6], [9, 9, 5], [15, 30, 7]] as const) {
      const decimal = e / 100 - 0.5 * aversion * (sd / 100) ** 2;
      expect(100 * decimal).toBeCloseTo(e - sd ** 2 / tolerance, 9);
      expect((e - rf) / 100 / (aversion * (sd / 100) ** 2)).toBeCloseTo((tolerance * (e - rf)) / (2 * sd ** 2), 9);
    }
    const told = JSON.stringify([pack.lesson, pack.cards]);
    expect(told).toContain('½ × A × variance');
    expect(told).toContain('200 ÷ A');
    expect(0.12 - 2 * 0.2 ** 2).toBeCloseTo(0.04, 9);
  });

  it('names the rate as the topics on pricing models do', () => {
    expect(JSON.stringify(pack)).not.toMatch(/(?<!risk-free )safe rate/i);
  });

  it('nothing in the drawing touches', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
