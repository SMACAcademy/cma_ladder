import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T02';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c = 1) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** The line of least squares, found by halving steps on the sum of squares and not by a formula. */
function seek(xs: number[], ys: number[]): [number, number] {
  let [a, b] = [avg(ys), 0];
  const miss = (p: number, q: number) => xs.reduce((s, x, i) => s + (ys[i]! - p - q * (x - avg(xs))) ** 2, 0);
  for (let step = 64; step > 1e-7; step /= 2) {
    for (let moved = true; moved; ) {
      moved = false;
      for (const [da, db] of [[step, 0], [-step, 0], [0, step], [0, -step]] as const) if (miss(a + da, b + db) < miss(a, b)) { a += da; b += db; moved = true; }
    }
  }
  return [a - b * avg(xs), b];
}

describe('T02 demand forecasting: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T02.moving-average': (q) => avg(col(q).slice(q.prompt.text.includes('**four') ? 3 : 2)),
      'T02.weighted-moving-average': (q) => q.prompt.tables![0]!.rows.reduce((s, r) => s + n(r[1]) * Number(new RegExp(`([\\d.]+) for ${r[0]}`).exec(q.prompt.text)![1]), 0),
      'T02.sales-behind-an-average': (q) => {
        const xs = col(q);
        const next = cap(q, /for [A-Z][a-z]+ is ([\d,]+)/);
        expect(avg(xs)).toBe(cap(q, /was ([\d,]+)/));
        return next * 4 - xs[1]! - xs[2]! - xs[3]!;
      },
      'T02.smoothing-one-step': (q) => {
        const [a, old, real] = [cap(q, /constant of ([\d.]+)/), cap(q, /was ([\d,]+)/), cap(q, /In fact ([\d,]+)/)];
        return old * (1 - a) + real * a;
      },
      'T02.smoothing-two-steps': (q) => {
        const a = cap(q, /constant of ([\d.]+)/);
        return col(q).reduce((f, x) => f * (1 - a) + x * a, cap(q, /was ([\d,]+)/));
      },
      'T02.constant-behind-a-forecast': (q) => {
        const [old, real, next] = [cap(q, /forecast ([\d,]+)/), cap(q, /and ([\d,]+) were/), cap(q, /[A-Z][a-z]+ is ([\d,]+)/)];
        return (next - old) / (real - old);
      },
      'T02.trend-over-even-years': (q) => {
        const [a, b] = seek(col(q, 0).map((y) => y - 2020), col(q));
        return Math.round((a + b * (cap(q, /for (\d{4})/) - 2020)) * 1e4) / 1e4;
      },
      'T02.demand-from-its-cause': (q) => {
        const g = (re: RegExp) => cap(q, re);
        const [k, sx, sy, sxy, sxx] = [g(/n = (\d+)/), g(/ΣX = (\d+)/), g(/ΣY = (\d+)/), g(/ΣXY = ([\d,]+)/), g(/ΣX² = (\d+)/)];
        const b = (sxy / k - (sx / k) * (sy / k)) / (sxx / k - (sx / k) ** 2);
        return sy / k + b * (n(/for (?:a|an) .*$/.exec(q.prompt.text)![0]) - sx / k);
      },
      'T02.quarter-from-the-year': (q) => {
        expect(col(q).reduce((a, b) => a + b, 0)).toBe(400);
        return (cap(q, /sell ([\d,]+)/) * n(q.prompt.tables![0]!.rows[cap(q, /\*\*Q(\d)/) - 1]![1])) / 400;
      },
      'T02.strongest-quarter-without-season': (q) => {
        const free = q.prompt.tables![0]!.rows.map((r) => ({ id: r[0], x: Math.round(n(r[1]) / Number(r[2])) })).sort((a, b) => b.x - a.x);
        expect(free[0]!.x).toBeGreaterThan(free[1]!.x);
        return `${free[0]!.id}, with ${free[0]!.x} units`;
      },
      'T02.seasonal-relative-by-averages': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number));
        for (const r of rows) expect(r[0]! + r[1]! + r[2]! + r[3]!).toBe(r[4]);
        return avg(rows.map((r) => r[cap(q, /\*\*Q(\d)/) - 1]!)) / avg(rows.flatMap((r) => r.slice(0, 4)));
      },
      'T02.trend-with-season': (q) => {
        const t = (cap(q, /of (\d{4})\*\*/) - cap(q, /sales of (\d{4}) to/)) * 4 + cap(q, /\*\*Q(\d)/);
        return (cap(q, /T = ([\d,]+)/) + cap(q, /\+ (\d+)t/) * t) * Number(q.prompt.tables![0]!.rows[(t - 1) % 4]![1]);
      },
      'T02.centred-average': (q) => {
        const xs = q.prompt.tables![0]!.rows.flatMap((r) => r.slice(1).map(Number));
        const i = (cap(q, /to Q\d of (\d{4})/) - 2024) * 4 + cap(q, /to Q(\d)/) - 1;
        return avg([avg(xs.slice(i - 2, i + 2)), avg(xs.slice(i - 1, i + 3))]);
      },
      'T02.mean-absolute-deviation': (q) => avg(col(q, 1).map((f, i) => Math.abs(f - col(q, 2)[i]!))),
      'T02.better-of-two-methods': (q) => {
        const xs = col(q);
        const three = avg([3, 4, 5].map((i) => Math.abs(xs[i]! - avg(xs.slice(i - 3, i)))));
        const last = avg([3, 4, 5].map((i) => Math.abs(xs[i]! - xs[i - 1]!)));
        const f = (x: number) => String(Math.round(x * 10) / 10);
        return three < last ? `The three-month average: ${f(three)} against ${f(last)}` : `The latest month: ${f(last)} against ${f(three)}`;
      },
    },
  });

  it('either method wins at some seeds', () => {
    const wins = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'T02.better-of-two-methods', i + 1)).startsWith('The three'));
    expect(wins.filter(Boolean).length).toBeGreaterThan(15);
    expect(wins.filter(Boolean).length).toBeLessThan(85);
  });

  intermediateChecks(templates, pack);
});
