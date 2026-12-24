import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F17';
import { answerOf, at, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** Average as a balance: the rate at which gains and losses against it cancel out. */
const balance = (parts: readonly (readonly [size: number, cost: number])[]) => {
  const total = parts.reduce((s, [a]) => s + a, 0);
  return parts.reduce((s, [a, c]) => s + (a / total) * c, 0);
};

describe('F17 weighted average and marginal cost: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F17.average-at-book-values': (q) => balance(rows(q).map((r) => [n(r[1]), n(r[2])] as const)),
      'F17.average-with-tax-still-to-take-off': (q) => {
        const [ke, tax] = [cap(q, /require (\d+)%/), cap(q, /tax is (\d+)%/) / 100];
        const cost = (l: string) => (/^\d+% pref/.test(l) ? parseInt(l) : /^\d/.test(l) ? parseInt(l) * (1 - tax) : ke);
        return balance(rows(q).map((r) => [n(r[1]), cost(r[0]!)] as const));
      },
      'F17.average-at-market-values': (q) =>
        balance([
          [at(q, 'Equity shares of ₹ 10 each') * at(q, 'Market price of an equity share'), at(q, 'Cost of equity')],
          [at(q, 'Debentures of ₹ 100 each') * at(q, 'Market price of a debenture'), at(q, 'Cost of debentures after tax')],
        ]),
      'F17.market-value-of-equity-split-with-reserves': (q) => {
        const [c, r, d] = rows(q).map((x) => [n(x[1]), n(x[2])] as const) as [readonly [number, number], readonly [number, number], readonly [number, number]];
        expect(cap(q, /has ([\d,]+) equity/) * 10).toBe(c[0]);
        // Blend the two costs of equity at book values, and give the blend the whole market value.
        return balance([[cap(q, /has ([\d,]+) equity/) * cap(q, /at ₹ (\d+) each/), balance([c, r])], d]);
      },
      'F17.average-from-prices-dividends-and-tax': (q) => {
        const [, price, next, pref, debt] = rs(q) as [number, number, number, number, number];
        const [g, rp, rd, tax] = pc(q) as [number, number, number, number];
        return balance([[cap(q, /has ([\d,]+) equity/) * price, (100 * next) / price + g], [pref, rp], [debt, rd - (rd * tax) / 100]]);
      },
      'F17.cost-of-equity-behind-the-average': (q) => {
        const [w, d, r, tax] = pc(q) as [number, number, number, number];
        const ke = n(answerOf(q));
        expect(balance([[d, r * (1 - tax / 100)], [100 - d, ke]])).toBeCloseTo(w, 6);
        return ke;
      },
      'F17.share-of-debt-for-a-wanted-average': (q) => {
        const [ke, r, tax, w] = pc(q) as [number, number, number, number];
        const d = n(answerOf(q));
        expect(balance([[d, r * (1 - tax / 100)], [100 - d, ke]])).toBeCloseTo(w, 6);
        return d;
      },
      'F17.cost-of-new-money-in-a-mix': (q) => {
        const [total, kept] = rs(q) as [number, number];
        const [share, kd, kr, kn] = pc(q) as [number, number, number, number];
        const debt = (total * share) / 100;
        return balance([[debt, kd], [kept, kr], [total - debt - kept, kn]]);
      },
      'F17.marginal-cost-of-the-last-rupee': (q) => {
        const [wd, we] = pc(q) as [number, number];
        const total = rs(q)[0]!;
        const [d, e] = rows(q) as [string[], string[]];
        const now = (r: string[], w: number) => n(total <= n(r[1]) / (w / 100) ? r[2] : r[3]);
        return balance([[wd, now(d, wd)], [we, now(e, we)]]);
      },
      'F17.break-point-of-retained-earnings': (q) => {
        const x = n(answerOf(q));
        expect((x * pc(q)[1]!) / 100).toBeCloseTo(rs(q)[0]!, 4);
        return x;
      },
      'F17.where-the-marginal-cost-first-rises': (q) => {
        const [kept, loan] = rs(q) as [number, number];
        const [e, p, d] = pc(q) as [number, number, number];
        expect(e + p + d).toBe(100);
        return Math.min(kept / e, loan / d) * 100;
      },
      'F17.projects-against-a-rising-cost': (q) => {
        const [low, high] = pc(q) as [number, number];
        const list = rows(q).map((r) => ({ l: r[0]!, out: n(r[1]), r: n(r[2]) })).sort((a, b) => b.r - a.r);
        const limit = rs(q)[0]!;
        const ok = list.filter((x, i) => x.r > (list.slice(0, i + 1).reduce((s, y) => s + y.out, 0) <= limit ? low : high)).map((x) => x.l).sort();
        return ok.length === 1 ? `${ok[0]} only` : `${ok.slice(0, -1).join(', ')} and ${ok.at(-1)}`;
      },
      'F17.average-after-a-new-loan': (q) => {
        const [debt, loan, , price, , next] = rs(q) as [number, number, number, number, number, number];
        const [r1, r2, g, tax] = pc(q) as [number, number, number, number];
        return balance([[cap(q, /has ([\d,]+) equity/) * price, (100 * next) / price + g], [debt, r1 - (r1 * tax) / 100], [loan, r2 - (r2 * tax) / 100]]);
      },
    },
  });
  financeChecks(templates, pack);
});
