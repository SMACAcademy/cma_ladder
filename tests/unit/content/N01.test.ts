import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N01';
import { answerOf, build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { aimIn, bestOf, cornersOf, figuresOf, grows, printedOnes, rowsIn, uses, type Row } from './N01.kit';

const num = (s: string) => Number(s.replace('−', '-').replace(/[₹%,\s*]/g, ''));
const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
const text = (q: McqQuestion) => q.prompt.text;
const all = (q: McqQuestion, re: RegExp) => [...text(q).matchAll(re)].map((m) => num(m[1]!));
const row = (takes: number[], sense: Row['sense'], rhs: number): Row => ({ takes, sense, rhs });
/** Which option is kept by the same plans as the rule? Both are tried on a grid. */
function sameRule(q: McqQuestion, keeps: (x: number, y: number) => boolean): string {
  const fits = q.options.filter((o) => {
    const parts = o.text.split(' and ').map((t) => /^(.+) ([≤≥]) (.+)$/.exec(t)!);
    const side = (t: string, x: number, y: number) => uses(figuresOf(t, ['x', 'y']), [x, y]) + (/^[\d,]+$/.test(t) ? num(t) : 0);
    for (let x = 0; x <= 24; x++) for (let y = 0; y <= 24; y++) {
      const ok = parts.every((m) => (m[2] === '≤' ? side(m[1]!, x, y) <= side(m[3]!, x, y) + 1e-9 : side(m[1]!, x, y) >= side(m[3]!, x, y) - 1e-9));
      if (ok !== keeps(x, y)) return false;
    }
    return true;
  });
  expect(fits, q.id).toHaveLength(1);
  return fits[0]!.text;
}

describe('N01 models and the graph: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N01.blend-share-as-a-limit': (q) => {
        const [a, b, p] = all(q, /(\d+)%/g) as [number, number, number];
        const least = /hold at least/.test(text(q));
        return sameRule(q, (x, y) => (least ? a * x + b * y >= p * (x + y) : a * x + b * y <= p * (x + y)));
      },
      'N01.ratio-as-a-limit': (q) => {
        const m = /(at least|at most) (\d+) .+? for every (\d+) /.exec(text(q))!;
        const [p, r] = [num(m[2]!), num(m[3]!)];
        return sameRule(q, (x, y) => (m[1] === 'at least' ? x / p >= y / r - 1e-9 : y / p <= x / r + 1e-9));
      },
      'N01.most-of-the-cheap-grade': (q) => {
        const [p, a, b] = all(q, /(\d+)%/g) as [number, number, number];
        const T = num(/exactly ([\d,]+)/.exec(text(q))![1]!);
        return bestOf([row([1, 1], '=', T), row([a - p, b - p], '>=', 0)], [0, 1], 'max').value;
      },
      'N01.stock-at-the-end': (q) => {
        const [s0, d1, d2, s2] = [/holds (\d+)/, /sell ([\d,]+)/, / and ([\d,]+) in/, /least (\d+) must/].map((re) => num(re.exec(text(q))![1]!)) as [number, number, number, number];
        const fits = q.options.filter((o) => { const m = /^x \+ y ≥ ([\d,]+)$/.exec(o.text); return m && s0 + num(m[1]!) - d1 - d2 === s2; });
        expect(fits).toHaveLength(1);
        return fits[0]!.text;
      },
      'N01.two-month-plan': (q) => {
        const [d, k, c] = cells(q) as [number[], number[], number[]];
        const h = num(/costs (₹ \d+) more/.exec(text(q))![1]!);
        // x and y are made, s is stored.
        return bestOf([row([1, 0, -1], '=', d[0]!), row([0, 1, 1], '=', d[1]!), row([1, 0, 0], '<=', k[0]!), row([0, 1, 0], '<=', k[1]!)], [c[0]!, c[1]!, h], 'min').value;
      },
      'N01.load-on-the-last-road': (q) => {
        const [P, , C] = [/P has (\d+)/, /Q has (\d+)/, /buyer C (\d+)/].map((re) => num(re.exec(text(q))![1]!)) as [number, number, number];
        const fits = q.options.filter((o) => [[1, 2], [5, 3], [0, 4]].every(([x, y]) => {
          const told = uses(figuresOf(o.text, ['x', 'y']), [x!, y!]) + o.text.replace(/\s/g, '').split(/(?=[+−])/).filter((t) => /^[+−]?\d+$/.test(t)).reduce((s, t) => s + num(t.replace('+', '')), 0);
          return told === C - (P - x! - y!);
        }));
        expect(fits).toHaveLength(1);
        return fits[0]!.text;
      },
      'N01.freight-in-two-unknowns': (q) => {
        const [p, r, need] = cells(q) as [number[], number[], number[]];
        const cost = (x: number, y: number) => {
          const top = [x, y, p[3]! - x - y];
          return top.reduce((s, v, j) => s + v * p[j]! + (need[j]! - v) * r[j]!, 0);
        };
        const fits = q.options.filter((o) => [[0, 0], [1, 0], [0, 1], [4, 7]].every(([x, y]) => {
          const t = o.text.replace('Z = ', '').replace(/[,\s]/g, '').replace(/−/g, '-');
          const k = t.split(/(?=[+-])/).filter((s) => /^[+-]?\d+$/.test(s)).reduce((s, v) => s + Number(v), 0);
          return uses(figuresOf(o.text.replace('Z = ', ''), ['x', 'y']), [x!, y!]) + k === cost(x!, y!);
        }));
        expect(fits).toHaveLength(1);
        return fits[0]!.text;
      },
      'N01.most-of-x-in-a-fixed-order': (q) => {
        const [T, H] = [/exactly ([\d,]+)/, /There are ([\d,]+)/].map((re) => num(re.exec(text(q))![1]!)) as [number, number];
        const [a, b] = all(q, /takes (\d+)/g) as [number, number];
        return bestOf([row([1, 1], '=', T), row([a, b], '<=', H)], [1, 0], 'max').value;
      },
      'N01.cheapest-fixed-batch': (q) => {
        const [P, Q] = cells(q) as [number[], number[]];
        const [T, p, w] = [/exactly ([\d,]+)/, /at least (\d+)%/, /at most (\d+)%/].map((re) => num(re.exec(text(q))![1]!)) as [number, number, number];
        return bestOf([row([1, 1], '=', T), row([P[0]! - p, Q[0]! - p], '>=', 0), row([P[1]! - w, Q[1]! - w], '<=', 0)], [P[2]!, Q[2]!], 'min').value;
      },
      'N01.best-plan-with-a-promise': (q) => { const { aim, worth } = aimIn(text(q)); const rows = rowsIn(text(q)); expect(rows).toHaveLength(3); return bestOf(rows, worth, aim).value; },
      'N01.contributions-that-tie': (q) => {
        const pts = [...text(q).matchAll(/\((\d+), (\d+)\)/g)].map((m) => [num(m[1]!), num(m[2]!)]);
        const [P, Q] = pts.slice(-2);
        const fits = q.options.filter((o) => {
          const m = /^(\d*)p = (\d*)q$/.exec(o.text)!;
          const z = [Number(m[2] || 1), Number(m[1] || 1)];
          const top = Math.max(...pts.map((r) => uses(z, r)));
          return uses(z, P!) === top && uses(z, Q!) === top;
        });
        expect(fits).toHaveLength(1);
        return fits[0]!.text;
      },
      'N01.whole-plans-on-the-best-edge': (q) => {
        const [P, Q] = [...text(q).matchAll(/\((\d+), (\d+)\)/g)].map((m) => [num(m[1]!), num(m[2]!)]) as [number[], number[]];
        const [dx, dy] = [Math.abs(P[0]! - Q[0]!), Math.abs(P[1]! - Q[1]!)];
        let n = 0;
        for (let i = 0; i <= dx * dy; i++) if (i % dx === 0 && i % dy === 0) n += 1;
        const z = all(q, /(₹ \d+)/g);
        expect(uses(z, P)).toBe(uses(z, Q));
        return n;
      },
      'N01.hours-short-for-the-promises': (q) => {
        const rows = rowsIn(text(q));
        expect(rows).toHaveLength(4);
        expect(cornersOf(rows)).toHaveLength(0);
        const hours = rows[3]!;
        return bestOf(rows.slice(0, 3), hours.takes, 'min').value - hours.rhs;
      },
      'N01.hours-from-which-a-limit-idles': (q) => {
        const use = [/also takes (\d+)/, /and an? [^.]*?(\d+)\./].map((re) => num(re.exec(text(q).split('(market)')[1]!)![1]!));
        const rows = rowsIn(text(q));
        expect(rows).toHaveLength(2);
        return bestOf(rows, use, 'max').value;
      },
      'N01.best-plan-in-an-open-region': (q) => {
        const k = num(/y ≤ (\d+)x/.exec(text(q))![1]!);
        const m = num(/y \+ (\d+)/.exec(text(q))![1]!);
        const n = num(/x \+ y ≥ (\d+)/.exec(text(q))![1]!);
        const rows = [row([-k, 1], '<=', 0), row([1, -1], '<=', m), row([1, 1], '>=', n)];
        const fits = q.options.filter((o) => !grows(rows, aimIn(o.text).worth, 'max'));
        expect(fits, q.id).toHaveLength(1);
        return fits[0]!.text;
      },
      'N01.best-plan-in-whole-units': (q) => {
        const rows = rowsIn(text(q));
        const { worth } = aimIn(text(q));
        expect(rows).toHaveLength(2);
        const top = bestOf(rows, worth, 'max');
        const near = /near \(([\d.]+), ([\d.]+)\)/.exec(text(q))!;
        expect(top.at[0]![0]).toBeCloseTo(Number(near[1]), 1.9);
        expect(top.at[0]![1]).toBeCloseTo(Number(near[2]), 1.9);
        let best = 0;
        for (let x = 0; x < 50; x++) for (let y = 0; y < 50; y++) if (rows.every((r) => uses(r.takes, [x, y]) <= r.rhs)) best = Math.max(best, uses(worth, [x, y]));
        expect(best).toBeLessThan(top.value);
        return best;
      },
      'N01.what-a-promise-costs': (q) => {
        const [h, z] = cells(q) as [number[], number[]];
        const [H, k] = [/resource, ([\d,]+)/, /at least ([\d,]+)/].map((re) => num(re.exec(text(q))![1]!)) as [number, number];
        const hours = row(h, '<=', H);
        return bestOf([hours], z, 'max').value - bestOf([hours, row([0, 1], '>=', k)], z, 'max').value;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('no table is wider than seven columns, and a negative figure stands in brackets after a sign', () => {
    for (const t of templates) for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      for (const x of q.prompt.tables ?? []) expect(x.head.length).toBeLessThanOrEqual(7);
      expect([q.prompt.text, q.explanation, ...(q.working ?? []).map((w) => w.text)].join('\n'), q.id).not.toMatch(/[×÷+−] −\d/);
    }
  });

  it('contributions that tie: the marked answer names two corners of the same edge', () => {
    for (let seed = 1; seed <= 100; seed++) expect(answerOf(build<McqQuestion>(templates, 'N01.contributions-that-tie', seed))).not.toBe('p = q');
  });

  it('no factor 1 before an unknown, and no plural after a single one', () => {
    for (const t of templates) for (let seed = 1; seed <= 150; seed++) expect(printedOnes(build<McqQuestion>(templates, t.id, seed)), `${t.id} ${seed}`).toEqual([]);
  });

  it('hours short for the promises: every offered shortage is a figure above nil', () => {
    for (let seed = 1; seed <= 200; seed++) for (const o of build<McqQuestion>(templates, 'N01.hours-short-for-the-promises', seed).options) expect(num(o.text.replace(/[^\d,−]/g, '')), o.text).toBeGreaterThan(0);
  });
});
