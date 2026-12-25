import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V08';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sign = (s: string) => (s.trim().startsWith('−') ? -1 : 1) * n(s);
const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows.map((r) => r.map(sign));
const show = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x + (x < 0 ? -1e-7 : 1e-7))).toLocaleString('en-IN')}`;
/** Area from the middle, by adding up thin strips: a second way beside the engine's series. */
function area(z: number): number {
  const N = 2000;
  let s = 0;
  for (let i = 0; i < N; i++) s += Math.exp(-0.5 * (((i + 0.5) * z) / N) ** 2);
  return Math.round((10000 * (s * z)) / N / Math.sqrt(2 * Math.PI)) / 10000;
}
const two = (z: number) => Math.round(Math.abs(z) * 100) / 100;

describe('V08 expected NPV and its standard deviation: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V08.expected-npv-of-two-open-years': (q) => show(q.prompt.tables![0]!.rows.reduce((a, r) => a + (n(r[1]!) * Number(r[2]) + n(r[3]!) * (1 - Number(r[2]))) * n(r[4]!), 0) - rs(q)[0]!),
      'V08.spread-when-years-move-together': (q) => rows(q).reduce((a, r) => a + r[1]! * r[2]!, 0),
      'V08.spread-with-independent-years': (q) => Math.sqrt(rows(q).reduce((a, r) => a + (r[1]! * r[2]!) ** 2, 0)),
      'V08.spread-from-good-and-poor-years': (q) => {
        // Half the average squared distance between two draws, year by year.
        const v = q.prompt.tables![0]!.rows.map((r) => Number(r[2]) * (1 - Number(r[2])) * ((n(r[1]!) - n(r[3]!)) * n(r[4]!)) ** 2);
        return Math.sqrt(v[0]! + v[1]!);
      },
      'V08.spread-with-a-given-correlation': (q) => {
        const [a, b] = rows(q).map((r) => r[1]! * r[2]!) as [number, number];
        const m = /of (−?)(0\.\d)\./.exec(q.prompt.text)!;
        const k = (m[1] ? -1 : 1) * Number(m[2]);
        // Year 2 split into a part that follows year 1 and a part that stands alone.
        return Math.hypot(a + k * b, b * Math.sqrt(1 - k * k));
      },
      'V08.chance-of-a-weak-second-year': (q) => {
        const [p, w, s] = pc(q) as [number, number, number];
        return (p * w + (100 - p) * s) / 100;
      },
      'V08.expected-npv-over-the-paths': (q) => {
        const [o, hi, lo] = rs(q) as [number, number, number];
        const p = cap(q, /good with a chance of (0\.\d)/);
        const [f1, f2] = [cap(q, /factors of (\d\.\d+)/), cap(q, /and (\d\.\d+) for year 2/)];
        const [g, b] = rows(q) as [number[], number[]];
        const avg = (r: number[]) => r[3]! + r[2]! * (r[1]! - r[3]!);
        return show(p * (hi * f1 + avg(g) * f2) + (1 - p) * (lo * f1 + avg(b) * f2) - o);
      },
      'V08.spread-of-mixed-flows': (q) => {
        const t = rows(q);
        return Math.sqrt(t.reduce((a, r) => a + (r[1]! * r[3]!) ** 2, 0) + t.reduce((a, r) => a + r[2]! * r[3]!, 0) ** 2);
      },
      'V08.spread-over-four-paths': (q) => {
        const [p, g, b] = [cap(q, /will be good with a chance of (0\.\d)/), cap(q, /After a good year 1, year 2 is good with a chance of (0\.\d)/), cap(q, /this chance is (0\.\d)/)];
        const x = q.prompt.tables![0]!.rows.map((r) => sign(r[2]!));
        const w = [p * g, p * (1 - g), (1 - p) * b, (1 - p) * (1 - b)];
        // Half the average squared distance between two draws is the variance.
        let v = 0;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) v += (w[i]! * w[j]! * (x[i]! - x[j]!) ** 2) / 2;
        return Math.sqrt(v);
      },
      'V08.linked-part-behind-a-known-spread': (q) => {
        const [total, a, b] = rs(q) as [number, number, number];
        const [f1, f2] = [/: (0\.\d+) for year 1/, /and (0\.\d+) for year 2/].map((r) => Number(r.exec(q.conventions!.join(' '))![1])) as [number, number];
        const x = n(answerOf(q));
        expect(Math.sqrt((a * f1) ** 2 + (b * f2) ** 2 + (x * f1 + x * f2) ** 2)).toBeCloseTo(total, -1);
        return x;
      },
      'V08.least-risk-for-each-rupee-of-npv': (q) => {
        const t = q.prompt.tables![0]!.rows.map((r) => [r[0]!, n(r[1]!) / n(r[2]!)] as const);
        return `Project ${[...t].sort((a, b) => b[1] - a[1])[0]![0]}`;
      },
      'V08.chance-of-a-negative-npv': (q) => {
        const [m, s] = rs(q) as [number, number];
        return 100 * (0.5 - area(m / s));
      },
      'V08.chance-of-an-index-above-a-level': (q) => {
        const [o, m, s] = rs(q) as [number, number, number];
        const z = (o * (cap(q, /above (1\.\d\d)/) - 1) - m) / s;
        return 100 * (0.5 - Math.sign(z) * area(two(z)));
      },
      'V08.chance-of-a-negative-npv-from-yearly-figures': (q) => {
        const t = rows(q);
        const m = t.reduce((a, r) => a + r[1]! * r[3]!, 0) - rs(q)[0]!;
        const xs = t.map((r) => r[2]! * r[3]!);
        const s = q.prompt.text.includes('**together fully**') ? xs[0]! + xs[1]! + xs[2]! : Math.hypot(...xs);
        return 100 * (0.5 - area(two(m / s)));
      },
      'V08.chance-of-an-npv-between-two-levels': (q) => {
        const [m, s, lo, hi] = rs(q) as [number, number, number, number];
        const g = (x: number) => Math.sign(x - m) * area(Math.abs(x - m) / s);
        return 100 * (g(hi) - g(lo));
      },
      'V08.highest-outlay-for-a-wanted-safety': (q) => {
        const [m, s] = rs(q) as [number, number];
        const x = n(answerOf(q));
        expect(0.5 - area((m - x) / s)).toBeCloseTo(pc(q)[0]! / 100, 2);
        return m - ({ 5: 1.645, 10: 1.28, 20: 0.84 } as Record<number, number>)[pc(q)[0]!]! * s;
      },
      'V08.best-project-within-a-rule-on-risk': (q) => {
        const t = q.prompt.tables![0]!.rows.map((r) => [r[0]!, n(r[1]!), n(r[2]!)] as const);
        const ok = t.filter((r) => 0.5 - area(r[1] / r[2]) <= pc(q)[0]! / 100 + 0.0004);
        return `Project ${[...ok].sort((a, b) => b[1] - a[1])[0]![0]}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it.each(['V08.expected-npv-of-two-open-years', 'V08.expected-npv-over-the-paths'])('%s: the sign varies and so does the place of the answer', (id) => {
    let below = 0;
    const places = [0, 0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, id, seed);
      const v = sign(answerOf(q));
      if (v < 0) below++;
      places[q.options.filter((o) => sign(o.text) < v).length]!++;
    }
    expect(below).toBeGreaterThan(20);
    expect(below).toBeLessThan(170);
    expect(Math.max(...places), places.join(' ')).toBeLessThanOrEqual(144);
  });

  it('every printed area is right to four places', () => {
    for (const id of ['V08.chance-of-a-negative-npv', 'V08.chance-of-an-index-above-a-level', 'V08.chance-of-an-npv-between-two-levels']) {
      for (let seed = 1; seed <= 100; seed++) {
        const t = build<McqQuestion>(templates, id, seed).prompt.tables![0]!;
        for (const [z, a] of t.rows) {
          const g = area(Math.abs(sign(z!)));
          expect(Number(a)).toBeCloseTo(t.head[1]!.includes('left') ? 0.5 + Math.sign(sign(z!)) * g : g, 4);
        }
      }
    }
  });
});
