import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C51.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C51';
import { answerOf, build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string | undefined) => (s === 'Nil' ? 0 : Number((s ?? '').replace('−', '-').replace(/[₹,\s]/g, '')));
const cols = (q: McqQuestion, i = 0) => (q.prompt.tables?.[i]?.rows ?? []).map((r) => r.slice(1).map(num));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Name, figures and weights of a payoff table whose last row holds the probabilities. */
function risk(q: McqQuestion) {
  const rows = q.prompt.tables![0]!.rows;
  const all = cols(q);
  const w = all.at(-1)!;
  expect(add(w)).toBeCloseTo(1, 9);
  return { names: rows.slice(0, -1).map((r) => r[0]!), t: all.slice(0, -1), w };
}
/** Average of a row, as if the events came exactly ten times. */
const mean = (r: number[], w: number[]) => add(r.flatMap((x, j) => Array.from({ length: Math.round(w[j]! * 10) }, () => x))) / 10;
const tops = (t: number[][]) => t[0]!.map((_, j) => t.map((r) => r[j]!).sort((a, b) => b - a)[0]!);
const only = (names: string[], score: number[]) => {
  const top = Math.max(...score);
  expect(score.filter((s) => Math.abs(s - top) < 1e-9)).toHaveLength(1);
  return names[score.indexOf(top)]!;
};
/** Profit of a day counted piece by piece from the cash that comes in and goes out. */
function stock(q: McqQuestion) {
  const [c, p, s] = [cap(q, /at ₹ (\d+) each every/), cap(q, /them at ₹ (\d+)\./), cap(q, /goes for ₹ (\d+) each/)];
  const d = q.prompt.tables![0]!.rows.map((r) => Number(r[0]));
  const w = cols(q).map((r) => r[0]!);
  const t = d.map((b) => d.map((n) => Math.min(b, n) * p + Math.max(0, b - n) * s - b * c));
  return { d, w, t };
}

describe('C51 decisions with probabilities: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'C51.probability-from-the-records': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.map(Number) as [number, number]);
        const limit = cap(q, /at (?:least|most) (\d+)/);
        const out = rows.filter(([n]) => (/at least/.test(q.prompt.text) ? n < limit : n > limit));
        return 1 - add(out.map((r) => r[1])) / cap(q, /each of (\d+) days/);
      },
      'C51.chance-of-covering-the-fixed-cost': (q) => {
        const fixed = cap(q, /cost of ₹ ([\d,]+)/);
        const [u, e] = [0, 1].map((i) => q.prompt.tables![i]!.rows.map((r) => [num(r[0]), Number(r[1])] as const)) as [(readonly [number, number])[], (readonly [number, number])[]];
        // For each number sold, the chance of a contribution above what is needed for each unit.
        return 100 * add(u.map(([n, p]) => p * add(e.filter(([x]) => x > fixed / n).map((x) => x[1]))));
      },
      'C51.chance-of-one-event-or-the-other': (q) => {
        const [a, b, both] = [...q.prompt.text.matchAll(/0\.\d+/g)].map((m) => Number(m[0])) as [number, number, number?];
        // Only the first, only the second, and both.
        const j = both ?? a * b;
        expect(j).toBeLessThan(Math.min(a, b));
        return a - j + (b - j) + j;
      },
      'C51.choice-with-the-lowest-expected-cost': (q) => { const { names, t, w } = risk(q); return only(names, t.map((r) => -mean(r, w))); },
      'C51.expected-profit-of-one-venture': (q) => mean(cols(q).map((r) => r[1]!), cols(q).map((r) => r[0]!)),
      'C51.choice-with-the-highest-expected-profit': (q) => { const { names, t, w } = risk(q); return only(names, t.map((r) => mean(r, w))); },
      'C51.expected-profit-with-two-doubts': (q) => {
        const [u, e] = [0, 1].map((i) => q.prompt.tables![i]!.rows.map((r) => [num(r[0]), Number(r[1])] as const)) as [(readonly [number, number])[], (readonly [number, number])[]];
        return mean(u.map((x) => x[0]), u.map((x) => x[1])) * mean(e.map((x) => x[0]), e.map((x) => x[1])) - cap(q, /cost is ₹ ([\d,]+)/);
      },
      'C51.expected-regret-of-one-choice': (q) => {
        const { names, t, w } = risk(q);
        const row = t[names.indexOf(/of \*\*(.+?)\*\*/.exec(q.prompt.text)![1]!)]!;
        return 1000 * mean(tops(t).map((x, j) => x - row[j]!), w);
      },
      'C51.expected-profit-from-a-regret-table': (q) => {
        const { names, t, w } = risk(q);
        expect(names.at(-1)).toBe('Highest profit possible');
        return 1000 * (mean(t.at(-1)!, w) - Math.min(...t.slice(0, -1).map((r) => mean(r, w))));
      },
      'C51.average-profit-if-the-event-were-known': (q) => {
        const w = q.prompt.tables![0]!.head.slice(1).map((h) => Number(/([\d.]+)\)$/.exec(h)![1]));
        return mean(tops(cols(q)), w);
      },
      'C51.value-of-perfect-information': (q) => { const { t, w } = risk(q); return 1000 * (mean(tops(t), w) - Math.max(...t.map((r) => mean(r, w)))); },
      'C51.worth-of-knowing-the-demand': (q) => { const { w, t } = stock(q); return mean(tops(t), w) - Math.max(...t.map((r) => mean(r, w))); },
      'C51.daily-order-with-the-best-average': (q) => {
        const { d, w, t } = stock(q);
        return `${only(d.map(String), t.map((r) => mean(r, w)))} ${/buys (.+?) at ₹/.exec(q.prompt.text)![1]}`;
      },
      'C51.chance-that-justifies-one-more': (q) => {
        const [c, p, s] = [cap(q, /pays ₹ (\d+)/), cap(q, /it at ₹ (\d+)/), cap(q, /brings ₹ (\d+)/)];
        return 100 / (1 + (p - c) / (c - s));
      },
      'C51.average-sales-with-a-limited-stock': (q) => {
        const n = cap(q, /puts (\d+) /);
        const d = q.prompt.tables![0]!.rows.map((r) => Number(r[0]));
        const w = cols(q).map((r) => r[0]!);
        return mean(d, w) - mean(d.map((x) => Math.max(0, x - n)), w);
      },
      'C51.standard-deviation-of-a-profit': (q) => {
        const m = cap(q, /profit is ₹ ([\d,]+)/);
        const rows = cols(q);
        expect(add(rows.map(([p, x]) => p! * x!))).toBeCloseTo(m, 4);
        return Math.sqrt(add(rows.map(([p, x]) => p! * (x! - m) ** 2)));
      },
      'C51.least-risk-for-each-rupee-of-profit': (q) => only(q.prompt.tables![0]!.rows.map((r) => r[0]!), cols(q).map(([m, s]) => -s! / m!)),
    },
  });
  intermediateChecks(templates, pack);

  it('whoever looks at the most likely event only never gets the right choice', () => {
    let even = 0;
    for (let seed = 1; seed <= 300; seed++) {
      for (const [id, sign] of [['C51.choice-with-the-highest-expected-profit', 1], ['C51.choice-with-the-lowest-expected-cost', -1]] as const) {
        const q = build<McqQuestion>(templates, id, seed);
        const { names, t, w } = risk(q);
        const j = w.indexOf(Math.max(...w));
        expect(w.filter((x) => x === w[j])).toHaveLength(1);
        expect(only(names, t.map((r) => sign * r[j]!)), q.id).not.toBe(answerOf(q));
        if (sign === 1 && names[t.map(add).indexOf(Math.max(...t.map(add)))] !== answerOf(q)) even++;
      }
    }
    expect(even).toBeGreaterThan(130);
  });

  it('two events that may come together: both kinds come up, and the plain sum is always the marked error', () => {
    const kinds = new Set<boolean>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C51.chance-of-one-event-or-the-other', seed);
      const [a, b, j] = [...q.prompt.text.matchAll(/0\.\d+/g)].map((m) => Number(m[0])) as [number, number, number?];
      kinds.add(j === undefined);
      expect(q.options.map((o) => o.text), q.id).toContain(toDecimals(a + b, 2));
      expect(Number(answerOf(q))).toBeLessThan(a + b);
    }
    expect(kinds.size).toBe(2);
  });

  it('the best order is not always at the same place, and never the most likely demand', () => {
    const places = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C51.daily-order-with-the-best-average', seed);
      const { d, w } = stock(q);
      const i = d.indexOf(Number.parseInt(answerOf(q), 10));
      expect(w[i]).toBeLessThan(Math.max(...w));
      places.add(i);
    }
    expect(places.size).toBeGreaterThan(2);
  });
});
