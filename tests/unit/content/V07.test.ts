import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V07';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows.map((r) => r.map(n));
const show = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x + (x < 0 ? -1e-7 : 1e-7))).toLocaleString('en-IN')}`;
const betas = (q: McqQuestion) => [...q.prompt.text.matchAll(/beta of (\d\.\d+)/g)].map((m) => Number(m[1]));
/** Annuity and single factors to three places, away from the engine. */
const F = (r: number, t: number) => Math.round(1000 / (1 + r / 100) ** t) / 1000;
const A = (r: number, t: number) => Math.round((1000 * (1 - (1 + r / 100) ** -t)) / (r / 100)) / 1000;

describe('V07 certainty equivalents and risk-adjusted rates: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V07.coefficient-from-a-sure-sum': (q) => {
        const [hi, lo, sure] = rs(q) as [number, number, number];
        const p = pc(q)[0]! / 100;
        expect(sure).toBeGreaterThan(lo);
        return sure / (p * hi + (1 - p) * lo);
      },
      'V07.one-late-flow-in-money-of-today': (q) => {
        const [rf] = pc(q) as [number, number];
        const t = cap(q, /end of year (\d)/);
        return rs(q)[0]! * cap(q, /this year at (0\.\d+)/) * F(rf, t);
      },
      'V07.npv-from-sure-flows': (q) => {
        const rf = pc(q)[0]!;
        return show(rows(q).reduce((a, r) => a + r[1]! * r[2]! * F(rf, r[0]!), 0) - rs(q)[0]!);
      },
      'V07.which-plan-and-which-is-riskier': (q) => {
        const t = rows(q);
        const [a, b] = [1, 3].map((j) => t.reduce((s, r) => s + r[j]! * r[j + 1]! * r[5]!, 0)) as [number, number];
        expect(Math.min(a, b)).toBeGreaterThan(rs(q)[0]!);
        const lowerA = t.every((r) => r[2]! < r[4]!);
        expect(lowerA || t.every((r) => r[2]! > r[4]!)).toBe(true);
        const [best, risky] = [a > b ? 'A' : 'B', lowerA ? 'A' : 'B'];
        return best === risky ? `Choose Plan ${best}; it would also get the higher rate` : `Choose Plan ${best}; Plan ${risky} would get the higher rate`;
      },
      'V07.coefficient-at-which-npv-is-nil': (q) => {
        const [a, b, c] = rows(q) as [number[], number[], number[]];
        const x = n(answerOf(q));
        const npv = (k: number) => a[1]! * a[2]! * a[3]! + b[1]! * b[2]! * b[3]! + c[1]! * k * c[3]! - rs(q)[0]!;
        expect(npv(x - 0.0051)).toBeLessThan(0);
        expect(npv(x + 0.0051)).toBeGreaterThan(0);
        return x;
      },
      'V07.npv-lost-by-counting-risk-twice': (q) => rows(q).reduce((s, r) => s + r[1]! * r[2]! * (r[3]! - r[4]!), 0),
      'V07.npv-at-the-rate-of-its-class': (q) => {
        const [rf, u] = pc(q) as [number, number];
        const extra = { 'replacing worn-out machines': -2, 'new goods for known buyers': 3, 'new goods for new markets': 6 }[/class “(.+?)”/.exec(q.prompt.text)![1]!]!;
        const [o, c] = rs(q) as [number, number];
        return show(c * A(rf + u + extra, cap(q, /for (\d) years/)) - o);
      },
      'V07.npv-at-a-rate-set-by-the-spread': (q) => {
        const [o, c, sd] = rs(q) as [number, number, number];
        const cv = sd / c;
        const line = q.prompt.tables![0]!.rows[cv > 0.4 ? 2 : 1]!;
        expect(cv).toBeGreaterThan(0.2);
        expect(cv).toBeLessThan(0.6);
        return show(c * A(n(line[0]), cap(q, /each of the (\d) years/)) - o);
      },
      'V07.npv-at-the-rate-of-its-own-trade': (q) => {
        const [, b] = betas(q) as [number, number];
        const [rf, market] = pc(q) as [number, number];
        const [o, c] = rs(q) as [number, number];
        return show(c * A(Math.round(rf + b * (market - rf)), cap(q, /a year for (\d) years/)) - o);
      },
      'V07.rate-for-the-other-half-of-a-group': (q) => {
        const [g, k] = betas(q) as [number, number];
        const [w, rf, prem] = pc(q) as [number, number, number];
        const other = (100 * g - w * k) / (100 - w);
        expect(other).toBeGreaterThan(0.3);
        return rf + other * prem;
      },
      'V07.coefficient-that-matches-a-rate': (q) => {
        const [k, rf] = pc(q) as [number, number];
        return Math.exp(cap(q, /coefficient for year (\d)/) * (Math.log(1 + rf / 100) - Math.log(1 + k / 100)));
      },
      'V07.rate-hidden-in-a-coefficient': (q) => {
        const a = cap(q, /coefficient of (0\.\d+)/);
        return (100 + pc(q)[0]!) / a - 100;
      },
      'V07.yearly-rate-hidden-in-year-two': (q) => {
        const a = cap(q, /year 1 and (0\.\d+)/);
        const x = n(answerOf(q)) / 100;
        expect(Math.abs(a / (1 + pc(q)[0]! / 100) ** 2 - 1 / (1 + x) ** 2)).toBeLessThan(0.0002);
        return 100 * ((1 + pc(q)[0]! / 100) * a ** -0.5 - 1);
      },
      'V07.do-both-methods-agree': (q) => {
        const [o] = rs(q) as [number];
        const [s, r] = [rows(q).reduce((a, x) => a + x[1]! * x[2]! * x[3]!, 0) > o, rows(q).reduce((a, x) => a + x[1]! * x[4]!, 0) > o];
        return s === r ? `Both methods ${s ? 'accept' : 'reject'} it` : `Only the ${s ? 'certainty equivalents' : 'risk-adjusted rate'} accept${s ? '' : 's'} it`;
      },
      'V07.sure-cost-at-the-end': (q) => {
        const [o, c, last] = rs(q) as [number, number, number];
        const [k, rf] = pc(q) as [number, number];
        const t = cap(q, /a year for (\d) years/);
        return show(c * A(k, t) - last * F(rf, t) - o);
      },
      'V07.npv-when-the-risk-falls-later': (q) => {
        const [o, c] = rs(q) as [number, number];
        const [high, low] = pc(q) as [number, number];
        const [all, wait] = [cap(q, /a year for (\d) years/), cap(q, /first (\d) years/)];
        return show(c * A(high, wait) + c * A(low, all - wait) * F(high, wait) - o);
      },
    },
  });
  intermediateChecks(templates, pack);

  it.each(['V07.npv-from-sure-flows', 'V07.npv-at-the-rate-of-its-class', 'V07.npv-at-a-rate-set-by-the-spread', 'V07.npv-at-the-rate-of-its-own-trade', 'V07.sure-cost-at-the-end', 'V07.npv-when-the-risk-falls-later'])('%s: plans are accepted at times and rejected at others, and the place of the answer varies', (id) => {
    let below = 0;
    const places = [0, 0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, id, seed);
      const v = (s: string) => (s.startsWith('−') ? -1 : 1) * n(s);
      if (v(answerOf(q)) < 0) below++;
      places[q.options.filter((o) => v(o.text) < v(answerOf(q))).length]!++;
    }
    expect(below).toBeGreaterThan(20);
    expect(below).toBeLessThan(160);
    expect(Math.max(...places), places.join(' ')).toBeLessThanOrEqual(144);
  });

  it('all four verdicts of the two methods come up', () => {
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= 200; seed++) {
      const a = answerOf(build<McqQuestion>(templates, 'V07.do-both-methods-agree', seed));
      seen[a] = (seen[a] ?? 0) + 1;
    }
    expect(Object.values(seen)).toHaveLength(4);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(25);
  });

  it('the riskier plan is the better one at times', () => {
    const texts = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V07.which-plan-and-which-is-riskier', i + 1)));
    const both = texts.filter((t) => t.includes('it would also')).length;
    expect(both).toBeGreaterThan(15);
    expect(both).toBeLessThan(85);
  });

  it('the table of a risk that falls later never shows the same annuity twice', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const head = build<McqQuestion>(templates, 'V07.npv-when-the-risk-falls-later', seed).prompt.tables![0]!.head;
      expect(new Set(head).size, head.join(' | ')).toBe(head.length);
    }
  });

  it('the note on two methods does not claim that only one set of coefficients agrees', () => {
    for (let seed = 1; seed <= 20; seed++) expect(build<McqQuestion>(templates, 'V07.do-both-methods-agree', seed).explanation).toMatch(/would match the rate of \d+%/);
  });
});
