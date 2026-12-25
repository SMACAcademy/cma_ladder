import { describe, expect, it } from 'vitest';
import { between, callByParity, chanceUp, copyOf, curveAt, dOf, greeks, modelValue, onTree, oneStep, parityGap, putByParity, type Market } from '@/engine/markets/optionModels';

const STEP = { up: 1.2, down: 0.9, growth: 1.05 };
const M: Market = { spot: 100, strike: 95, years: 0.5, ratePct: 8, volatilityPct: 30, yieldPct: 2 };

describe('option models', () => {
  it('parity: each side follows from the other, with and without a dividend', () => {
    const base = { spot: 200, strike: 210, factor: 0.95 };
    expect(putByParity({ ...base, call: 12 })).toBeCloseTo(12 + 199.5 - 200, 12);
    expect(callByParity({ ...base, put: 11.5 })).toBeCloseTo(12, 12);
    expect(putByParity({ ...base, call: 12, dividend: 5 })).toBeCloseTo(16.5, 12);
    expect(parityGap({ ...base, call: 14, put: 11.5 })).toBeCloseTo(2, 12);
  });

  it('a copy of shares and a loan pays what the option pays, and costs what the tree says', () => {
    // Call at 105 on a share at 100: pays 15 at 120 and nil at 90.
    const c = copyOf(100, STEP, 15, 0);
    expect(c.shares).toBeCloseTo(0.5, 12);
    expect(c.lent).toBeCloseTo(-45 / 1.05, 12);
    for (const [e, pay] of [[120, 15], [90, 0]] as const) expect(c.shares * e + c.lent * 1.05).toBeCloseTo(pay, 10);
    expect(chanceUp(STEP)).toBeCloseTo(0.5, 12);
    expect(onTree('call', 100, 105, STEP, 1)).toBeCloseTo(c.value, 10);
    expect(oneStep('call', 100, 105, STEP)).toBeCloseTo(7.5 / 1.05, 10);
  });

  it('two steps: hand working, parity for European options, early use of a put', () => {
    // Ends 144, 108, 81. Put at 110 pays 0, 2, 29.
    const euro = (0.5 * 2 + 0.25 * 29) / 1.05 ** 2;
    expect(onTree('put', 100, 110, STEP, 2)).toBeCloseTo(euro, 10);
    expect(onTree('call', 100, 110, STEP, 2)).toBeCloseTo((0.25 * 34) / 1.05 ** 2, 10);
    expect(onTree('call', 100, 110, STEP, 2) - euro).toBeCloseTo(100 - 110 / 1.05 ** 2, 10);
    const [up, down] = [(0.5 * 2) / 1.05, Math.max(20, 15.5 / 1.05)];
    expect(onTree('put', 100, 110, STEP, 2, true)).toBeCloseTo(Math.max(10, (0.5 * up + 0.5 * down) / 1.05), 10);
    expect(onTree('call', 100, 110, STEP, 2, true)).toBeCloseTo(onTree('call', 100, 110, STEP, 2), 10);
  });

  it('the Greeks are the slopes of the value', () => {
    const slope = (kind: 'call' | 'put', key: 'spot' | 'years' | 'ratePct' | 'volatilityPct', h: number) =>
      (modelValue(kind, { ...M, [key]: M[key] + h }) - modelValue(kind, { ...M, [key]: M[key] - h })) / (2 * h);
    for (const kind of ['call', 'put'] as const) {
      const g = greeks(kind, M);
      expect(g.delta).toBeCloseTo(slope(kind, 'spot', 0.01), 4);
      expect(g.gamma).toBeCloseTo((greeks(kind, { ...M, spot: 100.01 }).delta - greeks(kind, { ...M, spot: 99.99 }).delta) / 0.02, 4);
      expect(g.theta).toBeCloseTo(-slope(kind, 'years', 0.0005), 2);
      expect(g.vega / 100).toBeCloseTo(slope(kind, 'volatilityPct', 0.01), 4);
      expect(g.rho / 100).toBeCloseTo(slope(kind, 'ratePct', 0.01), 4);
    }
    expect(modelValue('call', M) - modelValue('put', M)).toBeCloseTo(100 * Math.exp(-0.01) - 95 * Math.exp(-0.04), 6);
  });

  it('d1, the curve and a line between two areas', () => {
    expect(dOf({ ...M, yieldPct: 0 }).d1).toBeCloseTo((Math.log(100 / 95) + (0.08 + 0.045) * 0.5) / (0.3 * Math.sqrt(0.5)), 10);
    expect(curveAt(0)).toBeCloseTo(0.39894, 5);
    expect(between(0.254, 0.25, 0.5987, 0.26, 0.6026)).toBeCloseTo(0.60026, 6);
  });
});
