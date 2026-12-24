import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C50.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C50';
import { answerOf, build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string | undefined) => (s === 'Nil' ? 0 : Number((s ?? '').replace('−', '-').replace(/[₹,\s]/g, '')));
/** The printed table as [name, figures] in its own order. */
const rowsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => [String(r[0]), r.slice(1).map((c) => num(String(c)))] as const);
/** The one row with the highest score; two rows at the top are an error. */
function top(q: McqQuestion, score: (r: number[]) => number): string {
  const s = rowsOf(q).map(([name, r]) => ({ name, v: score([...r]) })).sort((a, b) => b.v - a.v);
  expect(s[0]!.v - s[1]!.v, `${q.id}: tie`).toBeGreaterThan(1e-9);
  return s[0]!.name;
}
const up = (r: number[]) => [...r].sort((a, b) => a - b);
const worstRegret = (q: McqQuestion) => {
  const all = rowsOf(q).map(([, r]) => r);
  return (r: number[]) => up(r.map((x, j) => up(all.map((o) => o[j]!)).at(-1)! - x)).at(-1)!;
};
const RULES: Record<string, (q: McqQuestion) => string> = {
  Maximin: (q) => top(q, (r) => up(r)[0]!),
  Maximax: (q) => top(q, (r) => up(r).at(-1)!),
  Laplace: (q) => top(q, (r) => r[0]! + r[1]! + r[2]!),
  'Minimax regret': (q) => { const g = worstRegret(q); return top(q, (r) => -g(r)); },
};

describe('C50 decisions without probabilities: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'C50.cheapest-way-at-a-known-output': (q) => {
        const x = cap(q, /exactly ([\d,]+) brackets/);
        return top(q, ([f, v]) => -(f! + v! * x));
      },
      'C50.profit-when-stock-meets-demand': (q) => {
        const [c, p, s, b, d] = [cap(q, /at ₹ (\d+) and/), cap(q, /them at ₹ (\d+)\./), cap(q, /for ₹ (\d+) each/), cap(q, /which (\d+) were/), cap(q, /and (\d+) were/)];
        return d * p + (b - d) * s - b * c;
      },
      'C50.stock-to-buy-by-a-cautious-rule': (q) => {
        const [c, p] = [cap(q, /at ₹ (\d+) before/), cap(q, /them at ₹ (\d+)\./)];
        const d = (/may be (\d+), (\d+), (\d+) or (\d+)/.exec(q.prompt.text) ?? []).slice(1).map(Number);
        const goods = /buys (.+?) at ₹/.exec(q.prompt.text)![1];
        const table = d.map((s) => d.map((x) => Math.min(s, x) * p - s * c));
        const score = /maximin/.test(q.prompt.text)
          ? table.map((r) => up(r)[0]!)
          : table.map((r) => -up(r.map((x, j) => up(table.map((o) => o[j]!)).at(-1)! - x)).at(-1)!);
        expect(up(score).at(-1)).toBeGreaterThan(up(score).at(-2)!);
        return `${d[score.indexOf(up(score).at(-1)!)]} ${goods}`;
      },
      'C50.choice-of-a-careful-or-a-bold-person': (q) => RULES[/maximin/.test(q.prompt.text) ? 'Maximin' : 'Maximax']!(q),
      'C50.careful-choice-from-a-table-of-costs': (q) => top(q, (r) => -up(r).at(-1)!),
      'C50.choice-when-all-events-count-alike': (q) => RULES.Laplace!(q),
      'C50.choice-with-a-weight-for-hope': (q) => {
        const a = cap(q, /optimism of (0\.\d)/);
        return top(q, (r) => up(r)[0]! + a * (up(r).at(-1)! - up(r)[0]!));
      },
      'C50.optimism-at-which-two-choices-are-equal': (q) => {
        const [x, y] = rowsOf(q).map(([, r]) => up([...r])) as [number[], number[]];
        // Halve the range until both weighed payoffs meet.
        let [lo, hi] = [0, 1];
        const gap = (a: number) => a * x.at(-1)! + (1 - a) * x[0]! - a * y.at(-1)! - (1 - a) * y[0]!;
        for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (gap(m) * gap(0) > 0) lo = m; else hi = m; }
        return lo;
      },
      'C50.regret-of-one-choice-in-one-event': (q) => {
        const [, act, event] = /chose \*\*(.+?)\*\*, and then the event “(.+?)”/.exec(q.prompt.text)!;
        const j = q.prompt.tables![0]!.head.indexOf(event!) - 1;
        const col = rowsOf(q).map(([name, r]) => [name, r[j]!] as const);
        return up(col.map((c) => c[1])).at(-1)! - col.find((c) => c[0] === act)![1];
      },
      'C50.choice-with-the-least-regret': (q) => RULES['Minimax regret']!(q),
      'C50.most-that-can-be-missed': (q) => {
        const act = /thinks of \*\*(.+?)\*\*/.exec(q.prompt.text)![1];
        return 1000 * worstRegret(q)([...rowsOf(q).find(([name]) => name === act)![1]]);
      },
      'C50.rule-behind-a-choice': (q) => {
        const act = /falls on \*\*(.+?)\*\*/.exec(q.prompt.text)![1];
        const hits = Object.keys(RULES).filter((r) => RULES[r]!(q) === act);
        expect(hits, q.id).toHaveLength(1);
        return hits[0]!;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('where events run from bad to good, every choice does better from left to right', () => {
    let seen = 0;
    for (const id of ['C50.choice-when-all-events-count-alike', 'C50.choice-with-the-least-regret', 'C50.careful-choice-from-a-table-of-costs'])
      for (let seed = 1; seed <= 100; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (!/^(Low|Weak|Few|Poor|Slow|Short)/.test(q.prompt.tables![0]!.head[1]!)) continue;
        seen += 1;
        for (const [, r] of rowsOf(q)) expect([...r]).toEqual(up([...r]));
      }
    expect(seen).toBeGreaterThan(50);
  });

  it('the most typical wrong rule never reaches the right choice', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const id of ['C50.choice-with-a-weight-for-hope', 'C50.choice-with-the-least-regret']) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(RULES.Laplace!(q), q.id).not.toBe(answerOf(q));
      }
      const q = build<McqQuestion>(templates, 'C50.choice-with-the-least-regret', seed);
      expect(RULES.Maximin!(q), q.id).not.toBe(answerOf(q));
    }
  });

  it('Hurwicz often leads to a choice that neither maximin nor maximax would give', () => {
    let own = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C50.choice-with-a-weight-for-hope', seed);
      const ends = rowsOf(q).map(([name, r]) => ({ name, lo: up([...r])[0]!, hi: up([...r]).at(-1)! }));
      const x = ends.find((e) => e.name === answerOf(q))!;
      if (ends.some((e) => e.lo > x.lo) && ends.some((e) => e.hi > x.hi)) own++;
    }
    expect(own).toBeGreaterThan(70);
  });

  it('each rule comes up behind a choice, and the right row is not always the same', () => {
    const [rules, places] = [new Map<string, number>(), new Set<number>()];
    for (let seed = 1; seed <= 200; seed++) {
      const rule = answerOf(build<McqQuestion>(templates, 'C50.rule-behind-a-choice', seed));
      rules.set(rule, (rules.get(rule) ?? 0) + 1);
      const q = build<McqQuestion>(templates, 'C50.choice-with-the-least-regret', seed);
      places.add(rowsOf(q).findIndex(([name]) => name === answerOf(q)));
    }
    expect([rules.size, places.size]).toEqual([4, 4]);
    for (const count of rules.values()) expect(count).toBeGreaterThan(25);
  });
});
