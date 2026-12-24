import { describe, expect, it } from 'vitest';
import { averagesWithInterest, cheapest, costOneByOne, costsInGroups, factorTable, failures, meanLife, yearlyAverages, type Wear } from '@/engine/operations/replacement';
import { makeRng } from '@/generators/rng';

const VAN: Wear = { price: 60_000, running: [10_000, 14_000, 20_000, 30_000, 42_000], resale: [40_000, 28_000, 20_000, 15_000, 12_000] };

describe('a machine that wears out', () => {
  it('gives the averages worked by hand', () => {
    const rows = yearlyAverages(VAN);
    expect(rows.map((r) => r.total)).toEqual([30_000, 56_000, 84_000, 119_000, 164_000]);
    expect(rows.map((r) => r.average)).toEqual([30_000, 28_000, 28_000, 29_750, 32_800]);
    expect(cheapest(rows).year).toBe(2);
    expect(rows.map((r) => r.ofYear)).toEqual([30_000, 26_000, 28_000, 35_000, 45_000]);
  });

  it('the costs of single years add up to the total, and the average falls while a year costs less than the average before it', () => {
    const rng = makeRng('wear');
    for (let i = 0; i < 200; i++) {
      const n = 7;
      let v = 100_000;
      const m: Wear = { price: 100_000, running: Array.from({ length: n }, () => rng.int(1000, 40_000)), resale: Array.from({ length: n }, () => (v = rng.int(0, v))) };
      const rows = yearlyAverages(m);
      let sum = 0;
      rows.forEach((r, j) => {
        sum += r.ofYear;
        expect(sum).toBeCloseTo(r.total, 6);
        const before = rows[j - 1];
        if (before && r.ofYear !== before.average) expect(r.average < before.average).toBe(r.ofYear < before.average);
      });
    }
  });

  it('with interest: equal sums at the same dates have the same present value, and at 0% nothing changes', () => {
    const f = factorTable(10, 5);
    expect(f).toEqual([0.909, 0.826, 0.751, 0.683, 0.621]);
    for (const paid of ['start', 'end'] as const) {
      averagesWithInterest(VAN, f, paid).forEach((r) => {
        const dates = Array.from({ length: r.year }, (_, i) => (paid === 'start' ? [1, ...f][i]! : f[i]!));
        const worth = VAN.price + VAN.running.slice(0, r.year).reduce((t, x, i) => t + x * dates[i]!, 0) - VAN.resale[r.year - 1]! * f[r.year - 1]!;
        expect(r.worth).toBeCloseTo(worth, 6);
        expect(dates.reduce((t, x) => t + x * r.average, 0)).toBeCloseTo(worth, 6);
      });
      expect(averagesWithInterest(VAN, [1, 1, 1, 1, 1], paid).map((r) => r.average)).toEqual(yearlyAverages(VAN).map((r) => r.average));
    }
  });

  it('refuses years without figures', () => {
    expect(() => yearlyAverages({ price: 1, running: [1], resale: [] })).toThrow(RangeError);
    expect(() => averagesWithInterest(VAN, [0.9], 'end')).toThrow(RangeError);
    expect(() => cheapest([])).toThrow(RangeError);
  });
});

describe('items that fail suddenly', () => {
  const P = [0.1, 0.2, 0.3, 0.4];

  it('gives the failures worked by hand', () => {
    expect(meanLife(P)).toBeCloseTo(3, 12);
    // 100; 200 + 10; 300 + 20 + 21; 400 + 30 + 42 + 34.1
    expect(failures(1000, P)).toEqual([100, 210, 341, 506.1]);
    expect(failures(1000, P, { whole: true })).toEqual([100, 210, 341, 506]);
    expect(costOneByOne(1000, P, 30)).toBeCloseTo(10_000, 9);
    expect(costsInGroups(1000, P, 30, 6).map((r) => r.total)).toEqual([9000, 15_300, 25_530, 40_713]);
  });

  it('in the long run as many fail in a period as the average life says', () => {
    expect(failures(1000, P, { periods: 200 }).at(-1)).toBeCloseTo(1000 / meanLife(P), 3);
  });

  it('agrees with items followed one by one', () => {
    const rng = makeRng('lamps');
    const [items, seen] = [200_000, [0, 0, 0, 0]];
    for (let i = 0; i < items; i++) {
      let age = 0;
      for (;;) {
        const u = rng.next();
        age += u < 0.1 ? 1 : u < 0.3 ? 2 : u < 0.6 ? 3 : 4;
        if (age > 4) break;
        seen[age - 1]! += 1;
      }
    }
    failures(items, P).forEach((n, i) => expect(seen[i]! / n).toBeCloseTo(1, 1));
  });

  it('refuses chances that do not add up to 1', () => {
    expect(() => meanLife([0.5, 0.4])).toThrow(RangeError);
    expect(() => failures(10, [1.2, -0.2])).toThrow(RangeError);
  });
});
