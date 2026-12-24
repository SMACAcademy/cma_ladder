import { describe, expect, it } from 'vitest';
import { bestCycle, bestExit, cycleCost, cycleYearly, endlessChain, keepThenReplace, level, risingChain, stillToCome, valueWithExit } from '@/engine/investment/lives';

const F = [0.9, 0.8, 0.7];

describe('lives of assets and projects', () => {
  it('costs a cycle and spreads it over its years', () => {
    // 100 + 10 × 0.9 + 20 × 0.8 − 40 × 0.8 = 93; 93 ÷ 1.7
    expect(cycleCost(100, [10, 20, 60], [70, 40, 5], F, 2)).toBeCloseTo(93, 9);
    expect(cycleYearly(100, [10, 20, 60], [70, 40, 5], F, 2)).toBeCloseTo(93 / 1.7, 9);
    expect(level(F, 3)).toBeCloseTo(2.4, 9);
  });

  it('finds the best cycle', () => {
    // 1 year: (100 + 9 − 63) ÷ 0.9 = 51.1; 2 years: 54.7; 3 years: (100 + 9 + 16 + 42 − 3.5) ÷ 2.4 = 68.1.
    expect(bestCycle(100, [10, 20, 60], [70, 40, 5], F)).toBe(1);
    expect(bestCycle(100, [10, 20, 60], [40, 40, 5], F)).toBe(2);
  });

  it('values endless chains, level and rising', () => {
    const k = 10;
    const long = Array.from({ length: 200 }, (_, i) => 50 / 1.1 ** (3 * i)).reduce((a, b) => a + b, 0);
    expect(endlessChain(50, 3, k)).toBeCloseTo(long, 6);
    const rising = Array.from({ length: 400 }, (_, i) => (50 * 1.04 ** (3 * i)) / 1.1 ** (3 * i)).reduce((a, b) => a + b, 0);
    expect(risingChain(50, 3, k, 4)).toBeCloseTo(rising, 6);
    expect(risingChain(50, 3, k, 0)).toBeCloseTo(endlessChain(50, 3, k), 9);
  });

  it('keeps an old machine for some years, then goes over to new ones', () => {
    // Now: −30 + 25 × 2.4 = 30. One year more: 22 × 0.9 − 20 × 0.9 + 25 × 1.5 = 39.3.
    expect(keepThenReplace([30, 20, 10], [22, 24], 25, F, 0, 3)).toBeCloseTo(30, 9);
    expect(keepThenReplace([30, 20, 10], [22, 24], 25, F, 1, 3)).toBeCloseTo(39.3, 9);
  });

  it('gives a project up in the best year', () => {
    // Year 1: 60 × 0.9 + 70 × 0.9 − 100 = 17; year 2: 54 + 32 + 50 × 0.8 − 100 = 26; year 3: 54 + 32 + 14 − 100 = 0.
    const [flows, exits] = [[60, 40, 20], [70, 50, 0]];
    expect([1, 2, 3].map((y) => Math.round(valueWithExit(100, flows, exits, F, y)))).toEqual([17, 26, 0]);
    expect(bestExit(100, flows, exits, F)).toBe(2);
    expect(stillToCome([60, 110, 121], 10, 1)).toBeCloseTo(200, 9);
  });
});
