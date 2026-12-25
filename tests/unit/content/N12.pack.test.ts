import { describe, expect, it } from 'vitest';
import { BACK, JOBS, NORMAL, PATHS, PLANS, STEPS, TIE, pack, totalAfter } from '@/content/N/N12.pack';
import { giveBack, leastCosts } from '@/engine/operations/crashPlans';
import { crashByDays, type CrashJob } from '@/engine/operations/crashing';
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

  const job = (id: string, after: string, time: number, most: number, slope: number): CrashJob => ({ id, after: after.split('').filter(Boolean), time, most, slope });
  const dayTo = (jobs: readonly CrashJob[], d: number) => { const p = leastCosts(jobs); const x = (n: number) => p.find((q) => q.duration === n)!.extra; return x(d) - x(d + 1); };

  it('a day taken back: the lesson and the question give the least cost of all plans, where new cuts alone miss it', () => {
    // P – Q 15, P – R – S 16 and T – S 15 at normal speed. The first day is bought on R.
    const small = [job('P', '', 5, 2, 5000), job('Q', 'P', 10, 2, 8000), job('R', 'P', 5, 2, 2000), job('T', '', 9, 2, 5000), job('S', 'RT', 6, 2, 6000)];
    expect(leastCosts(small).find((p) => p.duration === 15)!.cut).toEqual([0, 0, 1, 0, 0]);
    expect(dayTo(small, 14)).toBe(9000);
    expect(crashByDays(small).steps[1]).toMatchObject({ ids: ['P', 'T'], cost: 10000 });
    // A – D 15, A – C – E 17 and B – E 15. Two days are bought on C.
    const asked = [job('A', '', 5, 2, 6000), job('D', 'A', 10, 2, 9000), job('C', 'A', 6, 4, 3000), job('B', '', 9, 2, 7000), job('E', 'BC', 6, 2, 8000)];
    expect(leastCosts(asked).find((p) => p.duration === 15)!.cut).toEqual([0, 0, 2, 0, 0]);
    expect(dayTo(asked, 14)).toBe(11000);
    expect(pack.handwritten.some((q) => q.explanation.startsWith('₹ 11,000. A and E'))).toBe(true);
  });

  it('a dear step on two paths: the dearest first is not the best way back', () => {
    const jobs = [job('B', '', 6, 2, 4000), job('C', '', 6, 2, 5000), job('E', 'BC', 6, 2, 7000), job('X', '', 10, 0, 0)];
    expect(giveBack(jobs)).toMatchObject({ steps: [{ id: 'E', float: 2, days: 2 }], extra: 18000 });
    expect(leastCosts(jobs).at(-1)).toMatchObject({ duration: 10, extra: 14000 });
  });

  it('the drawings have no clashes', () => {
    const [net, bars] = pack.lesson.flatMap((b) => (b.type === 'diagram' ? [b.svg] : []));
    // The times inside the circles stand close to their lines by design, as in all networks of the site.
    expect(clashes(net!).filter((x) => /[A-Z]/.test(x))).toEqual([]);
    expect(clashes(bars!)).toEqual([]);
  });
});
