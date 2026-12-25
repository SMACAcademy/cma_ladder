import { describe, expect, it } from 'vitest';
import { areaBelow, callValue, distances, neutralChance, putValue, rightOnTree, stepBack, toGrow, toLeave, toStart, worths, type Moves } from '@/engine/investment/realOptions';

const M: Moves = { up: 1.5, down: 0.7, ratePct: 10 };

describe('real options on a tree', () => {
  it('prices the project itself at its worth', () => {
    expect(neutralChance(M)).toBeCloseTo(0.5, 12);
    expect(stepBack(150, 70, M)).toBeCloseTo(100, 10);
    expect(worths(100, M, 2).map((x) => Math.round(x * 100) / 100)).toEqual([225, 105, 49]);
    expect(() => neutralChance({ up: 1.05, down: 0.9, ratePct: 10 })).toThrow(RangeError);
  });

  it('agrees with a portfolio that copies the right', () => {
    // Right to sell for 92: nil or 22. Hold h of the project and lend b: 150h + 1.1b = 0, 70h + 1.1b = 22.
    const h = -22 / 80;
    const b = (-150 * h) / 1.1;
    expect(rightOnTree(100, M, 1, toLeave(92))).toBeCloseTo(100 * h + b, 10);
    expect(rightOnTree(100, M, 1, toLeave(92))).toBeCloseTo(10, 10);
    expect(rightOnTree(100, M, 1, toGrow(0.4, 38))).toBeCloseTo(10, 10);
  });

  it('two years: an early sale is worth more here, an early start is not', () => {
    expect(rightOnTree(100, M, 2, toLeave(92))).toBeCloseTo((0.25 * 43) / 1.21, 10);
    expect(rightOnTree(100, M, 2, toLeave(92), true)).toBeCloseTo(10, 10);
    expect(rightOnTree(100, M, 2, toStart(92), true)).toBeCloseTo(rightOnTree(100, M, 2, toStart(92)), 10);
  });

  it('call less put is worth less the price in money of today', () => {
    const [c, p] = [rightOnTree(100, M, 2, toStart(92)), rightOnTree(100, M, 2, toLeave(92))];
    expect(c - p).toBeCloseTo(100 - 92 / 1.21, 10);
  });
});

describe('the formula', () => {
  const t = { worth: 60, price: 64, years: 1, ratePct: 10, volatilityPct: 40 };
  it('gives distances, areas and values as a table would', () => {
    const { d1, d2 } = distances(t);
    expect(d1).toBeCloseTo(0.2887, 4);
    expect(d1 - d2).toBeCloseTo(0.4, 12);
    expect(areaBelow(0.29)).toBeCloseTo(0.6141, 4);
    expect(areaBelow(-0.11)).toBeCloseTo(0.4562, 4);
    expect(callValue(t)).toBeCloseTo(10.42, 1);
    expect(callValue(t) - putValue(t)).toBeCloseTo(60 - 64 * Math.exp(-0.1), 10);
  });
  it('is the limit of a tree with many short steps', () => {
    const n = 600;
    const up = Math.exp(0.4 / Math.sqrt(n));
    const m = { up, down: 1 / up, ratePct: 100 * (Math.exp(0.1 / n) - 1) };
    expect(rightOnTree(60, m, n, toStart(64))).toBeCloseTo(callValue(t), 1);
  });
});
