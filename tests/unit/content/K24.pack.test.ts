import { describe, expect, it } from 'vitest';
import { COST, LAMPS, LOAD, OPEN, RATIOS, THROUGHPUT, pack } from '@/content/K/K24.pack';
import { templates } from '@/generators/K/K24';
import { packSuite } from './C01.suite';

/** The best week by trying every number of the first two lamps. */
const bestWeek = (open: number) => {
  const [a, b, c] = LAMPS;
  const t = (l: (typeof LAMPS)[number]) => l.price - l.material;
  let best = 0;
  for (let x = 0; x <= a.most; x++) for (let y = 0; y <= b.most; y++) {
    const left = open - x * a.minutes - y * b.minutes;
    if (left < 0) break;
    best = Math.max(best, x * t(a) + y * t(b) + Math.min(c.most, Math.floor(left / c.minutes)) * t(c));
  }
  return best;
};

describe('K24 topic pack', () => {
  packSuite(pack, templates, 16);

  it('the worked example is the best week, and its ratios are right', () => {
    expect(RATIOS.map((x) => Math.round(x * 100) / 100)).toEqual([3, 2, 0.8]);
    expect(bestWeek(OPEN)).toBe(THROUGHPUT);
    expect([THROUGHPUT, THROUGHPUT - COST, THROUGHPUT / COST]).toEqual([84_600, 48_600, 2.35]);
    // The whole demand needs 2,600 minutes of welding: 108%.
    const need = LAMPS.reduce((s, l) => s + l.most * l.minutes, 0);
    expect(Math.round((100 * need) / OPEN)).toBe(LOAD[1][1]);
  });

  it('the two checks of the lesson are right', () => {
    const wall = LAMPS[2];
    expect(wall.made * (wall.price - wall.material)).toBe(3600);
    expect(bestWeek(OPEN + 600) - bestWeek(OPEN) - 2000).toBe(400);
    expect([600 * 45 - 2000, 600 * 12 - 2000, 400 - 200 * 15 - 400 * 10]).toEqual([25_000, 5200, -6600]);
    expect(wall.made * wall.price).toBe(15_600);
  });

  it('the hand-written questions are right', () => {
    expect(900_000 - 360_000 - 40_000).toBe(500_000);
    expect((1800 * (40_000 / 2000)) / 45_000).toBe(0.8);
    // Kiln: every number of vases, with bowls in the hours that are left.
    const plan = (v: number) => { const b = Math.min(300, 400 - 2 * v); return { t: v * 500 + b * 180, p: v * 200 + b * 140 }; };
    const all = Array.from({ length: 101 }, (_, v) => plan(v));
    expect(Math.max(...all.map((x) => x.p))).toBe(52_000);
    expect(plan(50).p).toBe(52_000);
    expect(Math.max(...all.map((x) => x.t))).toBe(plan(100).t);
    expect([plan(50).p - plan(100).p, plan(50).t - plan(100).t]).toEqual([4000, -7000]);
    expect([1.5 / 1.2, 0.9 / 1.2]).toEqual([1.25, 0.75].map((x) => expect.closeTo(x, 9)));
  });

  it('figures on the cards are right', () => {
    expect([(50 - 38) / 80, (2160 * 15) / 36_000, 8 * 32 - 40]).toEqual([0.15, 0.9, 216]);
  });
});
