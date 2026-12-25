import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R06.pack';
import { copyOf, modelValue, onTree, oneStep, parityGap, putByParity } from '@/engine/markets/optionModels';
import { templates } from '@/generators/R/R06';
import { packSuite } from './C01.suite';
import { allClashes, rd } from './R04.kit';

describe('R06 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the parity example: test, trade and gain', () => {
    expect(rd(Math.exp(-0.04), 4)).toBe(0.9608);
    expect(rd(Math.exp(0.04), 4)).toBe(1.0408);
    expect(parityGap({ call: 46, put: 22, spot: 500, strike: 500, factor: 0.9608 })).toBeCloseTo(4.4, 9);
    expect(putByParity({ call: 41.6, spot: 500, strike: 500, factor: 0.9608 })).toBeCloseTo(22, 9);
    expect(500 + 22 - 46).toBe(476);
    expect(rd(476 * 1.0408, 2)).toBe(495.42);
    expect(rd(4.4 * 1.0408, 2)).toBe(4.58);
    for (const [e, put, call] of [[430, 70, 0], [580, 0, -80]] as const) expect(rd(e + put + call - 495.42, 2)).toBe(4.58);
    // The premiums are what a volatility of about 24% gives.
    expect(modelValue('put', { spot: 500, strike: 500, years: 0.5, ratePct: 8, volatilityPct: 23 })).toBeGreaterThan(20);
  });

  it('the trees of the lesson', () => {
    const m = { up: 1.2, down: 0.9, growth: 1.02 };
    const c = copyOf(500, m, 90, 0);
    expect([c.shares, rd(-c.lent, 2), rd(c.value, 2)]).toEqual([expect.closeTo(0.6, 9), 264.71, 35.29]);
    expect([oneStep('call', 600, 510, m), oneStep('call', 450, 510, m), onTree('call', 500, 510, m, 2)].map((x) => rd(x, 2))).toEqual([100, 11.76, 46.14]);
    expect([oneStep('put', 600, 550, m), oneStep('put', 450, 550, m), onTree('put', 500, 550, m, 2, true), onTree('put', 500, 550, m, 2)].map((x) => rd(x, 2))).toEqual([5.88, 89.22, 61.13, 54.79]);
    expect(rd((0.8 * 90) / 1.02, 2)).toBe(70.59);
    // The same move with two prices and a yearly rate, and the calls that cover 600 shares.
    expect([600 / 500, 450 / 500, rd(Math.exp(0.08 * 0.25), 4), 1 + 0.08 * 0.25]).toEqual([1.2, 0.9, 1.0202, 1.02]);
    expect([600 * 600 - 1000 * 90, 600 * 450]).toEqual([270000, 270000]);
    expect(rd(500 / (1 + 0.08 * 0.5), 2)).toBe(480.77);
  });

  it('figures of cards and hand-written questions hold', () => {
    expect(rd(560 / 1.07, 2)).toBe(523.36);
    expect((210 - 30) / (720 - 540)).toBe(1);
    expect([18 + 244, 21 + 250]).toEqual([262, 271]);
    expect([copyOf(200, { up: 1.1, down: 0.9, growth: 1 }, 0, 30).shares, copyOf(200, { up: 1.1, down: 0.9, growth: 1 }, 10, 0).shares].map((x) => rd(x, 4))).toEqual([-0.75, 0.25]);
    expect([(0.7 * 60) / 1.15, (0.45 * 60) / 1.05, (0.7 * 60) / 1.05, (0.45 * 60) / 1.15].map((x) => rd(x, 2))).toEqual([36.52, 25.71, 40, 23.48]);
    expect([1100 * 1.1, 1100 * 0.95].map((x) => Math.round(x))).toEqual([1210, 1045]);
  });

  it('the drawings have no clashes', () => {
    const drawings = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    expect(drawings).toHaveLength(1);
    for (const svg of drawings) expect(allClashes(svg)).toEqual([]);
  });
});
