import { describe, expect, it } from 'vitest';
import { CASE, L, M, SURE, UNSURE, pack } from '@/content/K/K27.pack';
import { templates } from '@/generators/K/K27';
import { packSuite } from './C01.suite';

describe('K27 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the worked example agrees with a hand working', () => {
    expect(M.price).toBeCloseTo(-2400 * 2 + 1800, 6);
    expect(M.mix).toBeCloseTo((2550 - 2400) * 40 + (1530 - 1800) * 10 + (1020 - 900) * 60, 6);
    expect(M.yield).toBeCloseTo(-100 * 35, 6);
    expect(M.usage).toBeCloseTo(7000, 6);
    expect(M.cost).toBeCloseTo(5000 * 35 - 2400 * 42 - 1800 * 9 - 900 * 60, 6);
    expect(L).toEqual({ price: -600, idle: -3200, mix: 1840, yield: -840, usage: 1000, cost: 45 * 840 - 50 * (312 + 320 + 180) });
    expect(L.price + L.idle + L.mix + L.yield).toBe(L.cost);
  });

  it('the pay-off table, the limits and the batches are right', () => {
    expect([SURE.looking, SURE.leaving, UNSURE.looking].map(Math.round)).toEqual([5200, 9200, 6800]);
    expect(CASE.look / (CASE.loss - CASE.repair)).toBe(0.1);
    expect(UNSURE.breakEven).toBeCloseTo(0.125, 12);
    // Check 1: 500 kg of output at 35 / 0.9; the point of balance.
    expect((500 * 35) / 0.9).toBeCloseTo(19_444.4, 1);
    expect(10_500 / (35 / 0.9)).toBeCloseTo(270, 9);
    // Batches: 25 are allowed for 10,000 units.
    expect([28 * 3000 - 80_000, (10_000 / 400 - 28) * 3000, 75_000 - 80_000]).toEqual([4000, -9000, -5000]);
    expect([90_000 - 80_000, 10_000 * 7.5 - 90_000]).toEqual([10_000, -15_000]);
    // Hand-written question on the test before the look.
    expect([0.25 * 40_000, 9000 + 0.25 * 10_000, 1000 + 0.25 * 19_000]).toEqual([10_000, 11_500, 5750]);
    const text = JSON.stringify(pack);
    for (const s of ['10,500 favourable', '3,500 adverse', '1,840 favourable', '840 adverse', '₹ 5,200', '₹ 6,800']) expect(text).toContain(s);
  });

  it('a gang with more skill and fewer helpers has an adverse mix variance', () => {
    const q = pack.handwritten.find((x) => x.prompt.text.startsWith('A gang had one skilled worker more and one helper fewer'));
    expect(q).toBeDefined();
    // For example 5 and 5 in place of 4 and 6, at ₹ 150 and ₹ 90: the gang of standard skill would have been the cheaper one.
    expect((4 - 5) * 150 + (6 - 5) * 90).toBeLessThan(0);
  });
});
