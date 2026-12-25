import { describe, expect, it } from 'vitest';
import { MARKET, pack } from '@/content/R/R07.pack';
import { greeks, modelValue } from '@/engine/markets/optionModels';
import { templates } from '@/generators/R/R07';
import { packSuite } from './C01.suite';
import { allClashes, left, rd } from './R04.kit';

const at = (spot: number, kind: 'call' | 'put' = 'call') => greeks(kind, { ...MARKET, spot });

describe('R07 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the value, step by step', () => {
    expect([Math.log(500 / 480), Math.sqrt(0.5), Math.exp(-0.04)].map((x) => rd(x, 4))).toEqual([0.0408, 0.7071, 0.9608]);
    expect(rd(0.3 * 0.7071, 4)).toBe(0.2121);
    expect(rd(0.1033 / 0.2121, 4)).toBe(0.487);
    expect([0.48, 0.49, 0.27, 0.28].map((z) => rd(left(z), 4))).toEqual([0.6844, 0.6879, 0.6064, 0.6103]);
    expect([0.6844 + 0.7 * 0.0035, 0.6064 + 0.49 * 0.0039].map((x) => rd(x, 4))).toEqual([0.6869, 0.6083]);
    expect(rd(500 * 0.6869 - 480 * 0.9608 * 0.6083, 2)).toBe(62.91);
    expect(rd(500 * 0.6879 - 480 * 0.9608 * 0.6064, 2)).toBe(64.29);
    expect(rd(480 * 0.9608 * 0.3917 - 500 * 0.3131, 2)).toBeCloseTo(24.09, 1);
    expect(rd(62.91 + 461.18 - 500, 2)).toBe(24.09);
    expect(rd(500 + 62.91 - 461.18, 2)).toBe(101.73);
  });

  it('dividends as a sum and as a yield', () => {
    expect(rd(10 * Math.exp(-0.02), 2)).toBe(9.8);
    const [ln, sd] = [rd(Math.log(490.2 / 480), 4), 0.2121];
    const d1 = rd((ln + 0.0625) / sd, 4);
    const d2 = rd(d1 - sd, 4);
    expect([d1, d2]).toEqual([0.3937, 0.1816]);
    const mid = (z: number) => { const a = Math.floor(z * 100) / 100; const [x, y] = [rd(left(a), 4), rd(left(a + 0.01), 4)]; return rd(x + (z - a) * 100 * (y - x), 4); };
    expect(rd(490.2 * mid(d1) - 480 * 0.9608 * mid(d2), 2)).toBe(56.35);
    expect(rd(modelValue('call', { ...MARKET, yieldPct: 2 }), 2)).toBe(59.53);
  });

  it('the table of Greeks and the covered bank', () => {
    const [c, p] = [at(500), at(500, 'put')];
    expect([c.delta, p.delta].map((x) => rd(x, 3))).toEqual([0.687, -0.313]);
    expect([c.gamma, p.gamma].map((x) => rd(x, 4))).toEqual([0.0033, 0.0033]);
    expect([c.theta / 365, p.theta / 365, c.vega / 100, p.vega / 100, c.rho / 100, p.rho / 100].map((x) => rd(x, 2))).toEqual([-0.16, -0.06, 1.25, 1.25, 1.4, -0.9]);
    expect([500, 510, 490].map((s) => rd(at(s).value, 2))).toEqual([62.9, 69.94, 56.21]);
    expect([687 * 10 - 7040, -687 * 10 + 6690]).toEqual([-170, -180]);
    expect(rd(at(510).delta, 3)).toBe(0.719);
    expect(Math.round(687 / 0.313)).toBe(2195);
    expect(rd(62.9 + 6.87 + 0.5 * 0.0033 * 100, 2)).toBeCloseTo(69.94, 1);
  });

  it('implied volatility and hand-written questions', () => {
    expect([30, 35].map((v) => rd(modelValue('call', { ...MARKET, volatilityPct: v }), 2))).toEqual([62.9, 69.23]);
    expect(rd(30 + (5 * (66 - 62.9)) / (69.23 - 62.9), 1)).toBe(32.4);
    expect(26 + ((24 - 18.4) / (21.6 - 18.4)) * 4).toBeCloseTo(33, 9);
    expect([0.2, 0.3].map((z) => rd(left(z) - 0.5, 4))).toEqual([0.0793, 0.1179]);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(1);
    for (const svg of drawings) expect(allClashes(svg)).toEqual([]);
  });
});
