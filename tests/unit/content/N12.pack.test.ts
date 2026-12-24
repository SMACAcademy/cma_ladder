import { describe, expect, it } from 'vitest';
import { BACK, JOBS, NORMAL, PATHS, PLANS, STEPS, TIE, pack, totalAfter } from '@/content/N/N12.pack';
import { templates } from '@/generators/N/N12';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

/** The three paths written out, and every combination of days tried on them. */
const LINES = ['ABDF', 'ABEF', 'ACEF'];
const T: Record<string, [number, number, number]> = { A: [7, 1, 13], B: [7, 2, 4], C: [11, 3, 2], D: [8, 2, 6], E: [7, 1, 7], F: [6, 2, 10] };
const least = new Map<number, number>();
{
  const ids = Object.keys(T);
  const walk = (i: number, cut: Record<string, number>, cost: number): void => {
    if (i === ids.length) {
      const d = Math.max(...LINES.map((l) => [...l].reduce((a, x) => a + T[x]![0] - cut[x]!, 0)));
      least.set(d, Math.min(cost, least.get(d) ?? Infinity));
      return;
    }
    for (let k = 0; k <= T[ids[i]!]![1]; k++) walk(i + 1, { ...cut, [ids[i]!]: k }, cost + k * T[ids[i]!]![2]);
  };
  walk(0, {}, 0);
}

describe('N12 pack', () => {
  packSuite(pack, templates, 20);

  it('the solar roof: lengths, steps and totals that the lesson states, proved by all plans', () => {
    expect(PATHS.map((x) => [x.p.join(''), x.t])).toEqual([['ACEF', 31], ['ABDF', 28], ['ABEF', 27]]);
    expect(JOBS.map((j) => [j.time, j.most, j.slope / 1000])).toEqual(Object.values(T));
    expect(TIE).toBe(false);
    expect(STEPS.map((s) => [s.ids.join(''), s.cost, s.critical.length])).toEqual([['C', 2000, 1], ['C', 2000, 1], ['C', 2000, 1], ['F', 10000, 2], ['F', 10000, 2], ['BE', 11000, 2], ['A', 13000, 2]]);
    const cheapest = [...least].sort((a, b) => b[0] - a[0]).map(([d, c]) => [d, c * 1000]);
    expect(PLANS.map((p) => [p.duration, p.extra])).toEqual(cheapest);
    expect(PLANS.every((p) => p.ways === 1)).toBe(true);
    let sum = 0;
    STEPS.forEach((s, i) => { sum += s.cost; expect([NORMAL - i - 1, sum]).toEqual(cheapest[i + 1]); });
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(totalAfter)).toEqual([694000, 684000, 674000, 664000, 662000, 660000, 662000, 666000]);
    // Without the penalty, 28 days would be the cheapest.
    const plain = cheapest.map(([d, c]) => [d!, c! + 9000 * d!]).sort((a, b) => a[1]! - b[1]!);
    expect(plain[0]![0]).toBe(28);
  });

  it('the way back: 24, 21 and 21 days at full speed, two activities slowed down, the same least cost', () => {
    expect(LINES.map((l) => [...l].reduce((a, x) => a + T[x]![0] - T[x]![1], 0))).toEqual([21, 21, 24]);
    expect(BACK.steps).toEqual([{ id: 'D', float: 3, days: 2, saved: 12000 }, { id: 'B', float: 1, days: 1, saved: 4000 }]);
    expect(Object.values(T).reduce((a, x) => a + x[1] * x[2], 0)).toBe(66);
    expect(BACK.extra).toBe(least.get(24)! * 1000);
  });

  it('the drawings have no clashes', () => {
    const [net, bars] = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    // The times inside the circles stand close to their lines by design, as in all networks of the site.
    expect(clashes(net!).filter((x) => /[A-Z]/.test(x))).toEqual([]);
    expect(clashes(bars!)).toEqual([]);
  });
});
