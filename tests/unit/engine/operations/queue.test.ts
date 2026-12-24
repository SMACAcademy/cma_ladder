import { describe, expect, it } from 'vitest';
import { chanceOf, chanceOfAtLeast, constantService, hourlyCost, singleServer } from '@/engine/operations/queue';
import { makeRng } from '@/generators/rng';

describe('one queue at one server', () => {
  it('gives the figures worked by hand for 12 arrivals and 15 services an hour', () => {
    const m = singleServer(12, 15);
    expect(m.use).toBeCloseTo(0.8, 12);
    expect([m.inSystem, m.waiting, m.waitingIfAny]).toEqual([4, expect.closeTo(3.2, 12), 5]);
    expect([60 * m.timeInSystem, 60 * m.timeWaiting, 60 * m.waitIfAny].map((x) => Math.round(x * 1e9) / 1e9)).toEqual([20, 16, 20]);
    expect(hourlyCost(12, 15, 200, 150)).toBe(800);
  });

  it('agrees with the sums over the chances of 0, 1, 2 and more', () => {
    for (const [a, s] of [[3, 6], [9, 12], [18, 20], [5, 7]] as const) {
      const p = Array.from({ length: 4000 }, (_, n) => chanceOf(n, a, s));
      const add = (f: (n: number) => number) => p.reduce((t, x, n) => t + x * f(n), 0);
      const m = singleServer(a, s);
      expect(add(() => 1)).toBeCloseTo(1, 9);
      expect(add((n) => n)).toBeCloseTo(m.inSystem, 6);
      expect(add((n) => Math.max(0, n - 1))).toBeCloseTo(m.waiting, 6);
      expect(add((n) => Math.max(0, n - 1)) / add((n) => (n > 1 ? 1 : 0))).toBeCloseTo(m.waitingIfAny, 6);
      expect(add((n) => (n >= 3 ? 1 : 0))).toBeCloseTo(chanceOfAtLeast(3, a, s), 9);
      // Who arrives finds n before them with the same chance, and waits for n services.
      expect(add((n) => n / s)).toBeCloseTo(m.timeWaiting, 6);
    }
  });

  it('agrees with a long run of random arrivals, for both kinds of service', () => {
    const run = (constant: boolean) => {
      const rng = makeRng(`queue ${constant}`);
      let [clock, free, waited] = [0, 0, 0];
      const N = 400_000;
      for (let i = 0; i < N; i++) {
        clock += -Math.log(1 - rng.next()) / 9;
        const start = Math.max(clock, free);
        waited += start - clock;
        free = start + (constant ? 1 / 12 : -Math.log(1 - rng.next()) / 12);
      }
      return waited / N;
    };
    expect(run(false) / singleServer(9, 12).timeWaiting).toBeCloseTo(1, 1);
    expect(run(true) / constantService(9, 12).timeWaiting).toBeCloseTo(1, 1);
    expect(constantService(8, 12).waiting).toBeCloseTo(2 / 3, 9);
  });

  it('refuses a server that cannot keep up', () => {
    expect(() => singleServer(12, 12)).toThrow(RangeError);
    expect(() => constantService(13, 12)).toThrow(RangeError);
  });
});
