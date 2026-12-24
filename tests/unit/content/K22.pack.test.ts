import { describe, expect, it } from 'vitest';
import { BUDGET, CURVE, CUSTOMERS, NEED, POSTS, PROFITS, pack } from '@/content/K/K22.pack';
import { templates } from '@/generators/K/K22';
import { packSuite } from './C01.suite';

describe('K22 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the budget of the crew agrees with a hand working', () => {
    expect([NEED, POSTS, BUDGET]).toEqual([4500, 3, 3 * 320_000 + 150_000]);
    // Lots of half the size: 300 more set-ups and inspections.
    const hours = 600 * 6 + 900 * 2 + 1500;
    expect(hours).toBe(6900);
    expect(Math.ceil(hours / 1600) * 320_000 + 600 * 500 - BUDGET).toBe(790_000);
    expect(2400 * 200 + 300 * 500).toBe(630_000);
  });

  it('the curve of customers is right, in the text and in the drawing', () => {
    expect(PROFITS).toEqual([460, 260, 90, -40, -170]);
    expect(CURVE).toEqual([460, 720, 810, 770, 600]);
    expect((810 / 600) * 100).toBeCloseTo(135, 9);
    // The drawing keeps all points and words inside its frame.
    const svg = JSON.stringify(pack.lesson);
    for (const v of CURVE) expect(svg).toContain(`>${v}</text>`);
    for (const m of svg.matchAll(/ y=\\"([\d.]+)\\"/g)) { expect(Number(m[1])).toBeGreaterThan(14); expect(Number(m[1])).toBeLessThan(210); }
    // Elite Homes leaves: contribution lost, freight saved.
    expect(120 - CUSTOMERS[4][1]).toBe(-140);
  });

  it('the hand-written questions are right', () => {
    expect(200_000 + 1300 * 300 - 570_000).toBe(20_000);
    // The adviser: every plan for the two customers.
    const plan = (first: boolean, second: 'visit' | 'phone' | 'no') => (first ? 210_000 : 0) + (second === 'no' ? 0 : 130_000) - (second === 'phone' ? 40_000 : 0) - (first || second === 'visit' ? 360_000 : 0);
    const all = [true, false].flatMap((f) => (['visit', 'phone', 'no'] as const).map((s) => plan(f, s)));
    expect(all).toEqual([-20_000, -60_000, -150_000, -230_000, 90_000, 0]);
    // Cheaper paint.
    expect([80_000 - 240 * 250, 80_000 - 240 * 270, 1240 * 20, 80_000 - 60_000 - 24_800]).toEqual([20_000, 15_200, 24_800, -4800]);
  });

  it('figures in the scenes are right', () => {
    expect([1650 - 1600, 50 * 260, 1650 * 260]).toEqual([50, 13_000, 429_000]);
    expect(1.2 + 1.3 + 1.4).toBeCloseTo(3.9, 9);
    // 30% more lorries, nine tenths of the cost moving with them.
    expect(0.9 * 0.3).toBeCloseTo(0.27, 9);
    expect(300 - 52).toBe(248);
  });
});
