import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D08';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, rowsOf, total } from './D01.kit';

const cells = (q: McqQuestion) => rowsOf(q).map((r) => r.slice(1).map((x) => n(x)));
const words = ['first', 'second', 'third', 'fourth'];

describe('D08 analytics and model building: templates', () => {
  const figures = {
    'D08.share-in-the-rise': (q: McqQuestion) => {
      const rows = rowsOf(q);
      const part = rows.find((r) => r[0] === /due to “(.+?)”/.exec(q.prompt.text)![1])!;
      const rise = total(rows.slice(0, 3).map((r) => n(r[2]) - n(r[1])));
      expect(rise).toBe(cap(q, /rose by ₹ ([\d,]+) lakh/));
      return (100 * (n(part[2]) - n(part[1]))) / rise;
    },
    'D08.next-forecast-by-smoothing': (q: McqQuestion) => {
      const [a, f, x] = [cap(q, /α = ([\d.]+)\. For/), cap(q, /forecast (\d+) units/), cap(q, /and (\d+) units were/)];
      return a * x + (1 - a) * f;
    },
    // Quarters are counted one by one from the first quarter of 2025.
    'D08.trend-with-the-season': (q: McqQuestion) => {
      const [a, b, pct] = [cap(q, /y = (\d+) \+/), cap(q, /\+ (\d+)t/), cap(q, /usually (\d+)%/)];
      const want = words.indexOf(/In the (\w+) quarter/.exec(q.prompt.text)![1]!) + 1;
      let [year, quarter, y] = [2025, 1, a];
      while (year !== 2026 || quarter !== want) { y += b; quarter += 1; if (quarter > 4) { quarter = 1; year += 1; } }
      return y * (pct / 100);
    },
    'D08.mean-absolute-error': (q: McqQuestion) => total(cells(q).map(([f, a]) => Math.max(f!, a!) - Math.min(f!, a!))) / 4,
    'D08.accuracy-of-a-model': (q: McqQuestion) => {
      const [[tp, fn], [fp, tn]] = cells(q) as [[number, number], [number, number]];
      expect(tp + fn + fp + tn).toBe(cap(q, /tested on ([\d,]+) /));
      return 100 - (100 * (fn + fp)) / (tp + fn + fp + tn);
    },
    'D08.share-of-bad-cases-found': (q: McqQuestion) => {
      const [tp, fn] = cells(q)[0] as [number, number];
      return 100 - (100 * fn) / (tp + fn);
    },
  };
  templateSuite(templates, { atLeast: 20, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('the better forecast has the smaller mean absolute error, and errors with signs would mislead', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D08.which-forecast-was-better', seed);
      const rows = cells(q) as [number, number, number][];
      const off = (k: 1 | 2) => total(rows.map((r) => Math.abs(r[k] - r[0]))) / 4;
      const net = (k: 1 | 2) => Math.abs(total(rows.map((r) => r[k] - r[0]))) / 4;
      const best = off(1) < off(2) ? 1 : 2;
      expect(answerOf(q)).toBe(`Method ${best === 1 ? 'A' : 'B'}, with ${off(best).toFixed(1)}`);
      expect(net(best === 1 ? 2 : 1)).toBeLessThan(off(best));
    }
  });

  it('the price recommended brings the most profit, and not the most sales', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D08.price-that-the-model-recommends', seed);
      const cost = cap(q, /unit costs ₹ (\d+)/);
      const rows = rowsOf(q).map((r) => ({ t: r[0]!, p: n(r[0]), u: n(r[1]) }));
      const top = (f: (r: typeof rows[0]) => number) => [...rows].sort((a, b) => f(b) - f(a))[0]!.t;
      expect(answerOf(q)).toBe(top((r) => (r.p - cost) * r.u));
      expect(answerOf(q)).not.toBe(top((r) => r.p * r.u));
    }
  });

  it('the part that explains the fall lost the most rupees', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D08.where-does-the-fall-come-from', seed);
      const rows = rowsOf(q).map((r) => ({ t: r[0]!, d: n(r[1]) - n(r[2]), a: n(r[1]) }));
      expect(total(rows.map((r) => r.d))).toBe(cap(q, /fell by ₹ (\d+) lakh/));
      expect([...rows].sort((a, b) => b.d - a.d)[0]!.t).toBe(answerOf(q));
      expect([...rows].sort((a, b) => b.d / b.a - a.d / a.a)[0]!.t).not.toBe(answerOf(q));
    }
  });
});
