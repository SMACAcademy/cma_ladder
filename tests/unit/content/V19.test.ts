import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V19.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V19';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const two = (x: number) => Math.round((x + 1e-9) * 100) / 100;
const factors = (q: McqQuestion) => q.conventions!.flatMap((c: string) => (c.startsWith('Present value') ? [...c.matchAll(/0\.\d+/g)].map((m) => Number(m[0])) : []));
/** Dividends one by one for 1,500 years. */
const long = (last: number, g: (year: number) => number, k: number) => {
  let [d, v] = [last, 0];
  for (let y = 1; y <= 1500; y++) v += (d *= 1 + g(y) / 100) / (1 + k / 100) ** y;
  return v;
};
/** Dividends of the listed rates to the paisa, then a price for the rest. */
const inStages = (last: number, rates: readonly number[], slow: number, k: number, f: readonly number[]) => {
  const paid: number[] = [];
  for (const g of rates) paid.push(two((paid.at(-1) ?? last) * (1 + g / 100)));
  const price = two(two(paid.at(-1)! * (1 + slow / 100)) / ((k - slow) / 100));
  return two(paid.reduce((s, d, i) => s + d * f[i]!, 0)) + two(price * f[rates.length - 1]!);
};

describe('V19 valuing shares by dividends: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V19.value-for-one-year': (q) => (rs(q)[0]! + rs(q)[1]!) / (1 + pc(q)[0]! / 100),
      'V19.value-for-two-years': (q) => {
        const [a, b, p] = rs(q) as [number, number, number];
        const f = factors(q);
        return a * f[0]! + (b + p) * f[1]!;
      },
      'V19.value-of-a-level-dividend': (q) => long(rs(q)[1]!, () => 0, pc(q)[0]!),
      'V19.value-with-steady-growth': (q) => long(rs(q)[0]!, () => pc(q)[0]!, pc(q)[1]!),
      'V19.price-some-years-on': (q) => {
        const [g, k] = pc(q) as [number, number];
        return long(rs(q)[0]! * (1 + g / 100) ** (cap(q, /sell in (\d) years/) - 1), () => g, k);
      },
      'V19.value-with-growth-from-kept-profit': (q) => {
        const [b, r, k] = pc(q) as [number, number, number];
        const g = (b * r) / 100;
        return long((rs(q)[0]! * (1 - b / 100)) / (1 + g / 100), () => g, k);
      },
      'V19.value-when-new-money-earns-less': (q) => {
        // Year by year: old profit stays, and what is kept earns the lower rate.
        const [old, b, fresh, k] = pc(q) as [number, number, number, number];
        let e = (rs(q)[0]! * old) / 100;
        let v = 0;
        for (let y = 1; y <= 1500; y++) {
          v += (e * (1 - b / 100)) / (1 + k / 100) ** y;
          e += ((e * b) / 100) * (fresh / 100);
        }
        return v;
      },
      'V19.return-that-the-price-offers': (q) => {
        const [d, p] = rs(q) as [number, number];
        const [g, k] = pc(q) as [number, number];
        const r = ((d * (1 + g / 100)) / p) * 100 + g;
        expect(long(d, () => g, r)).toBeCloseTo(p, 4);
        return `It offers ${(Math.round(r * 10 + 1e-7) / 10).toFixed(1)}%, so it is priced ${long(d, () => g, k) > p ? 'below' : 'above'} its estimated value`;
      },
      'V19.growth-that-the-price-assumes': (q) => {
        const [p, d] = rs(q) as [number, number];
        let [lo, hi] = [-20, pc(q)[0]! - 0.01];
        for (let i = 0; i < 60; i++) {
          const mid = (lo + hi) / 2;
          if ((d * (1 + mid / 100)) / ((pc(q)[0]! - mid) / 100) < p) lo = mid;
          else hi = mid;
        }
        return lo;
      },
      'V19.price-with-the-dividend': (q) => rs(q)[0]! + long(rs(q)[0]!, () => pc(q)[0]!, pc(q)[1]!),
      'V19.value-of-growth-opportunities': (q) => rs(q)[0]! - rs(q)[1]! / (pc(q)[0]! / 100),
      'V19.growth-in-the-multiple': (q) => {
        const m = cap(q, /at (\d+) times/);
        return ((m - 100 / pc(q)[1]!) / m) * 100;
      },
      'V19.price-at-the-end-of-fast-growth': (q) => {
        const [fast, slow, k] = pc(q) as [number, number, number];
        return inStages(rs(q)[0]!, [fast, fast, fast], slow, k, [0, 0, 1]) - [1, 2, 3].reduce((d) => two(d * (1 + fast / 100)), rs(q)[0]!);
      },
      'V19.value-in-two-stages': (q) => {
        const [fast, slow, k] = pc(q) as [number, number, number];
        const v = inStages(rs(q)[0]!, [fast, fast, fast], slow, k, factors(q));
        expect(Math.abs(v / long(rs(q)[0]!, (y) => (y <= 3 ? fast : slow), k) - 1)).toBeLessThan(0.01);
        return v;
      },
      'V19.value-in-three-stages': (q) => {
        const rates = q.prompt.tables![0]!.rows.map((r) => n(r[1]));
        return inStages(rs(q)[0]!, rates, pc(q)[0]!, pc(q)[1]!, factors(q));
      },
      'V19.value-when-dividends-start-late': (q) => {
        const [g, k] = pc(q) as [number, number];
        const first = cap(q, /end of year (\d)/);
        return two(rs(q)[0]! / ((k - g) / 100)) * factors(q)[first - 2]!;
      },
      'V19.value-by-the-h-model': (q) => {
        const [fast, slow, k] = pc(q) as [number, number, number];
        const years = cap(q, /over (\d+) years/);
        const v = (rs(q)[0]! * (1 + slow / 100) + (rs(q)[0]! * (years / 2) * (fast - slow)) / 100) / ((k - slow) / 100);
        expect(Math.abs(v / long(rs(q)[0]!, (y) => (y <= years ? fast - ((fast - slow) * y) / years : slow), k) - 1)).toBeLessThan(0.12);
        return v;
      },
      'V19.return-by-the-h-model': (q) => {
        const [p, d] = rs(q) as [number, number];
        const [fast, slow] = pc(q) as [number, number];
        const h = cap(q, /over (\d+) years/) / 2;
        return slow + ((d + (d * slow) / 100 + (d * h * (fast - slow)) / 100) / p) * 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('prices lie above the value in some cases and below it in others', () => {
    const below = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V19.return-that-the-price-offers', i + 1))).filter((x) => x.includes('below')).length;
    expect(below).toBeGreaterThan(50);
    expect(below).toBeLessThan(150);
  });

  it('the middle stage stands still in some questions and falls year by year in others, always above the lasting rate', () => {
    const falls = Array.from({ length: 200 }, (_, i) => {
      const q = build<McqQuestion>(templates, 'V19.value-in-three-stages', i + 1);
      const [a, b, c, d] = q.prompt.tables![0]!.rows.map((r) => n(r[1])) as [number, number, number, number];
      const [slow, k] = pc(q) as [number, number];
      expect(a === b && b > c && c >= d && d > slow && slow < k, q.id).toBe(true);
      return c > d;
    }).filter(Boolean).length;
    expect(falls).toBeGreaterThan(60);
    expect(falls).toBeLessThan(140);
  });
});
