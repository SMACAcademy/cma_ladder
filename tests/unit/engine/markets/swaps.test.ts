import { describe, expect, it } from 'vitest';
import { chanceBehind, cheapestShare, compounded, costAfter, fixedSide, floatingSide, interestFor, netOfFixedPayer, parRate, protectionPayment, protectionPremium, swapGain } from '@/engine/markets/swaps';

describe('swaps', () => {
  it('interest by days', () => {
    expect(interestFor(36_50_000, 8, 90)).toBeCloseTo(72_000, 9);
    expect(interestFor(36_00_000, 8, 90, 360)).toBeCloseTo(72_000, 9);
  });

  it('gain from relative cost: the gap of the gaps, whoever is dearer', () => {
    const g = swapGain({ fixed: 9, margin: 0.4 }, { fixed: 10.5, margin: 0.9 });
    expect(g.total).toBeCloseTo(1, 12);
    expect(g.firstTakesFixed).toBe(true);
    expect(swapGain({ fixed: 9, margin: -0.5 }, { fixed: 9.6, margin: 1 }).firstTakesFixed).toBe(false);
    expect(swapGain({ fixed: 9, margin: 0.5 }, { fixed: 10, margin: 1.5 }).total).toBeCloseTo(0, 12);
    // The saving equals what both pay apart less what both pay when they change places.
    const [a, b] = [{ fixed: 8.2, margin: 0.3 }, { fixed: 9.9, margin: 1.1 }];
    expect(a.margin + b.fixed - (a.fixed + b.margin)).toBeCloseTo(swapGain(a, b).total, 12);
    expect(costAfter(8.2, 0, 8.4)).toBeCloseTo(-0.2, 12);
  });

  it('three borrowers: every order of kinds is tried', () => {
    const costs = [[0.5, 0.8, 9.4], [0.2, 0.3, 8.8], [0.6, 0.4, 9.1]];
    const all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.reduce((s, k, i) => s + costs[i]![k]!, 0));
    const best = cheapestShare(costs);
    expect(best.sum).toBeCloseTo(Math.min(...all), 12);
    expect(best.kinds.reduce((s, k, i) => s + costs[i]![k]!, 0)).toBeCloseTo(best.sum, 12);
    expect([...best.kinds].sort()).toEqual([0, 1, 2]);
  });

  it('net payment and an overnight rate that compounds', () => {
    expect(netOfFixedPayer(1_00_00_000, 7, 6, 73)).toBeCloseTo(20_000, 6);
    expect(netOfFixedPayer(1_00_00_000, 6, 7, 73)).toBeCloseTo(-20_000, 6);
    expect(compounded([[7.3, 50], [7.3, 50]])).toBeCloseTo(1.01 ** 2 - 1, 12);
  });

  it('a new swap at the par rate is worth nil, and pays more when rates rise', () => {
    const f = [0.94, 0.88, 0.82];
    const c = parRate(f);
    expect(fixedSide(100, c, f)).toBeCloseTo(100, 9);
    expect(floatingSide(100, (1 / 0.94 - 1) * 100, 0.94)).toBeCloseTo(100, 9);
    expect(fixedSide(100, c, [0.93, 0.86, 0.79])).toBeLessThan(100);
  });

  it('credit default swap: premium, payment, and the chance behind a spread', () => {
    expect(protectionPremium(10_00_00_000, 150, 73)).toBeCloseTo(3_00_000, 6);
    expect(protectionPayment(10_00_00_000, 35)).toBeCloseTo(6_50_00_000, 6);
    const p = chanceBehind(1.5, 40);
    expect((p / 100) * protectionPayment(100, 40)).toBeCloseTo(1.5, 12);
  });
});
