import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A43.pack';
import { templates } from '@/generators/A/A43';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const ratios = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d+(?::\d+)+/g)].map((m) => m[0].split(':').map(Number));
/** Shares as decimals. */
const shares = (r: number[] = []) => r.map((x) => x / r.reduce((s, v) => s + v, 0));
const fr = (q: McqQuestion) => [...q.prompt.text.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
const names = (q: McqQuestion) => [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? /^(\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
/** The printed option is a ratio with these shares, in lowest terms. */
const sameShares = (q: McqQuestion, want: number[]) => {
  const r = answerOf(q).split(':').map(Number);
  shares(r).forEach((s, i) => expect(s, q.prompt.text).toBeCloseTo((want[i] ?? NaN) / want.reduce((x, y) => x + y, 0), 9));
  for (let d = 2; d <= Math.max(...r); d++) expect(r.every((x) => x % d === 0)).toBe(false);
  return answerOf(q);
};
const years = (q: McqQuestion) => Number(/(\d) years’ purchase/.exec(q.prompt.text)?.[1]);

describe('A43 goodwill and admission: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A43.new-ratio-after-admission': (q) => {
        const [s = NaN] = fr(q);
        return sameShares(q, [...shares(ratios(q)[0]).map((x) => x - x * s), s]);
      },
      'A43.sacrificing-ratio': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        return sameShares(q, [0, 1].map((i) => (o[i] ?? 0) - (w[i] ?? 0)));
      },
      'A43.who-gains-when-the-ratio-changes': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const parts = answerOf(q).split('; ');
        parts.forEach((p, i) => {
          expect(p.startsWith(names(q)[i] ?? '?')).toBe(true);
          const m = /(\d+)\/(\d+)$/.exec(p);
          const size = m ? Number(m[1]) / Number(m[2]) : 0;
          expect(p.includes('gives up') ? size : -size, p).toBeCloseTo((o[i] ?? 0) - (w[i] ?? 0), 9);
        });
        return answerOf(q);
      },
      'A43.new-ratio-when-parts-of-shares-are-given': (q) => {
        const [a = NaN, b = NaN] = shares(ratios(q)[0]);
        const [x = NaN, y = NaN] = fr(q);
        return sameShares(q, [a * (1 - x), b * (1 - y), a * x + b * y]);
      },
      'A43.new-ratio-when-the-sources-are-stated': (q) => {
        const [a = NaN, b = NaN, c = NaN] = shares(ratios(q)[0]);
        const [s = NaN, x = NaN, y = NaN] = fr(q);
        expect(x + y).toBeCloseTo(1, 9);
        return sameShares(q, [a, b - s * x, c - s * y, s]);
      },
      'A43.premium-credited-to-an-old-partner': (q) => {
        const who = names(q).indexOf(/credited to (\w+)\?/.exec(q.prompt.text)?.[1] ?? '');
        return (rs(q)[1] ?? NaN) * (shares(ratios(q)[0])[who] ?? NaN);
      },
      'A43.goodwill-credited-in-the-sacrificing-ratio': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const given = [0, 1].map((i) => (o[i] ?? 0) - (w[i] ?? 0));
        const premium = (rs(q)[0] ?? NaN) * (w[2] ?? NaN);
        return Math.round((premium * (given[0] ?? NaN)) / ((given[0] ?? NaN) + (given[1] ?? NaN)));
      },
      'A43.goodwill-already-in-the-books': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const [book = NaN, value = NaN] = rs(q);
        const net = value * ((o[0] ?? NaN) - (w[0] ?? NaN)) - book * (o[0] ?? NaN);
        expect(q.prompt.text.includes(' rise ')).toBe(net > 0);
        return Math.round(Math.abs(net));
      },
      'A43.one-entry-for-a-changed-ratio': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const total = rows(q).reduce((s, r) => s + n(r[1]) * (r[0]?.startsWith('Fall') ? -1 : 1), 0);
        const net = o.map((x, i) => Math.round(total * x - total * (w[i] ?? NaN)));
        const list = (sign: number) => names(q).flatMap((name, i) => ((net[i] ?? 0) * sign > 0 ? [`${name} ₹ ${Math.abs(net[i] ?? 0).toLocaleString('en-IN')}`] : [])).join(', ');
        return `Debit ${list(-1)}; credit ${list(1)}`;
      },
      'A43.hidden-goodwill': (q) => {
        const [a = NaN, b = NaN, x = NaN] = rs(q);
        return Math.round(x / (fr(q)[0] ?? NaN)) - (a + b + x);
      },
      'A43.hidden-goodwill-credited-to-a-partner': (q) => {
        const [a = NaN, b = NaN, reserve = NaN, loss = NaN, x = NaN] = rs(q);
        const s = fr(q)[0] ?? NaN;
        const goodwill = x / s - (a + b + reserve - loss + x);
        return Math.round(goodwill * s * (shares(ratios(q)[0])[0] ?? NaN));
      },
      'A43.goodwill-by-average-profit': (q) => (rows(q).reduce((s, r) => s + n(r[1]) * (/loss/.test(r[0] ?? '') ? -1 : 1), 0) * years(q)) / 4,
      'A43.goodwill-by-weighted-average': (q) => {
        const [a = NaN, b = NaN, c = NaN, d = NaN] = rows(q).map((r) => n(r[1]));
        return ((a + 2 * b + 3 * c + 4 * d) * years(q)) / 10;
      },
      'A43.goodwill-by-super-profit': (q) => {
        const [assets = NaN, debts = NaN, profit = NaN, pay = NaN] = rows(q).map((r) => n(r[1]));
        return Math.round((profit - pay - ((assets - debts) * (pc(q)[0] ?? NaN)) / 100) * years(q));
      },
      'A43.goodwill-by-capitalising-profit': (q) => {
        const [profit = NaN, assets = NaN, debts = NaN] = rs(q);
        return Math.round((profit * 100) / (pc(q)[0] ?? NaN) - assets + debts);
      },
      'A43.goodwill-by-annuity': (q) => {
        const [a = NaN, b = NaN, c = NaN, fire = NaN, gain = NaN, capital = NaN] = rs(q);
        const rate = (pc(q)[0] ?? NaN) / 100;
        const y = Number(/value of (\d) years/.exec(q.prompt.text)?.[1]);
        const factor = Number(/₹ (\d\.\d+)\.$/.exec(q.conventions[0] ?? '')?.[1]);
        // The printed factor is the sum of the discounted rupees, to three places.
        expect(Array.from({ length: y }, (_, i) => (1 + rate) ** -(i + 1)).reduce((s, v) => s + v, 0)).toBeCloseTo(factor, 3);
        return Math.round(((a + fire + b + (c - gain)) / 3 - capital * rate) * factor);
      },
      'A43.goodwill-after-correcting-the-profits': (q) => {
        const [a = NaN, b = NaN, c = NaN, machine = NaN, stock = NaN] = rs(q);
        const second = b + machine - (machine * 0.1) / 2;
        const third = c - (machine - machine * 0.05) * 0.1 - stock;
        return Math.round(((a + second + third) / 3) * years(q));
      },
      'A43.profit-on-revaluation': (q) => {
        const net = (col: number) => ['Building', 'Stock', 'Furniture'].reduce((s, l) => s + at(q, l, col), 0) - at(q, 'Provision for doubtful debts', col);
        return net(2) - net(1) - at(q, 'Claim of a worker, not in the books', 2);
      },
      'A43.memorandum-revaluation-and-reserve': (q) => {
        const [gain = NaN, reserve = NaN] = rs(q);
        const x = shares(ratios(q)[0])[0] ?? NaN;
        return Math.round((gain + reserve) * (x - x * (1 - (fr(q)[0] ?? NaN))));
      },
      'A43.capital-the-newcomer-brings': (q) => {
        const s = fr(q)[0] ?? NaN;
        const old = rows(q).reduce((t, r) => t + (/Loss/.test(r[0] ?? '') ? -n(r[1]) : n(r[1])), 0);
        return Math.round((old * s) / (1 - s));
      },
      'A43.cash-to-bring-capitals-into-line': (q) => {
        const [ca = NaN, , brought = NaN] = rs(q);
        const gain = cap(q, /profit of ₹ ([\d,]+)/);
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const missing = (brought / (w[2] ?? NaN)) * (w[0] ?? NaN) - ca - gain * (o[0] ?? NaN);
        expect(q.prompt.text.includes('bring in?')).toBe(missing > 0);
        return Math.round(Math.abs(missing));
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const p = build<McqQuestion>(templates, 'A43.where-is-it-entered-on-admission', seed);
      if (/^(A fall|A larger|A bill|An increase)/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('debit side');
      if (/^(A rise|Investments|A creditor)/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('credit side');
      if (/^(A delivery|Cash)/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('new partner');
      const s = build<McqQuestion>(templates, 'A43.how-is-the-premium-recorded', seed);
      expect(answerOf(s).startsWith('Nothing')).toBe(/directly, outside|firm has no goodwill/.test(s.prompt.text));
    }
  });
});
