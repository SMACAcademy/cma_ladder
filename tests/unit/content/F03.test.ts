import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F03';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const s = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[%₹,\s]/g, ''));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** A column as signed numbers. */
const c = (q: McqQuestion, i: number) => rows(q).map((r) => s(r[i]));
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => total(xs) / xs.length;
const beta = (q: McqQuestion) => cap(q, /beta (?:of|is) (\d\.\d)/);
/** The table of two securities: the row with this label. */
const row = (q: McqQuestion, label: string) => rows(q).find((r) => r[0] === label)!.slice(1).map(s) as [number, number];
/** One thousand equal draws from the three states stand for the probabilities. */
const draws = (q: McqQuestion, i: number) => c(q, 1).flatMap((p, k) => Array.from({ length: Math.round(p * 1000) }, () => c(q, i)[k]!));
const spread = (xs: readonly number[]) => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)));
const together = (xs: readonly number[], ys: readonly number[]) => mean(xs.map((x, i) => (x - mean(xs)) * (ys[i]! - mean(ys))));
const variance = (w: number, a: number, b: number, cov: number) => w * w * a * a + (1 - w) ** 2 * b * b + 2 * w * (1 - w) * cov;

describe('F03 risk, return and the pricing model: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F03.return-of-one-year-on-a-share': (q) => (100 * (rs(q)[2]! + rs(q)[1]! - rs(q)[0]!)) / rs(q)[0]!,
      'F03.average-return-from-prices-and-dividends': (q) => {
        const [p, d] = [c(q, 1), c(q, 2)];
        return mean([1, 2, 3].map((i) => ((p[i]! + d[i]! - p[i - 1]!) / p[i - 1]!) * 100));
      },
      'F03.expected-return-over-three-states': (q) => mean(draws(q, 2)),
      'F03.standard-deviation-of-a-return': (q) => spread(draws(q, 2)),
      'F03.risk-from-the-returns-of-past-years': (q) => {
        const r = rows(q)[0]!.slice(1).map(s);
        return spread(r) * (/sample/.test(q.prompt.text) ? Math.sqrt(r.length / (r.length - 1)) : 1);
      },
      'F03.risk-for-each-point-of-return': (q) => Math.sqrt(cap(q, /\*\* of (\d+)/)) / pc(q)[0]!,
      'F03.expected-return-of-three-holdings': (q) => (100 * total(c(q, 1).map((x, i) => (x * c(q, 2)[i]!) / 100))) / total(c(q, 1)),
      'F03.share-of-money-for-a-wanted-return': (q) => {
        const [h, l, t] = pc(q) as [number, number, number];
        const w = n(answerOf(q)) / 100;
        expect(w * h + (1 - w) * l).toBeCloseTo(t, 6);
        return w * 100;
      },
      'F03.covariance-of-two-shares-over-states': (q) => together(draws(q, 2), draws(q, 3)),
      'F03.covariance-from-a-correlation': (q) => pc(q)[0]! * pc(q)[1]! * cap(q, /correlation is (\d\.\d)/),
      'F03.risk-of-a-mix-of-two-securities': (q) => {
        const [w] = row(q, 'Share of the money');
        const [a, b] = row(q, 'Standard deviation');
        return Math.sqrt(variance(w / 100, a, b, a * b * s(/correlation of (−?\d\.\d)/.exec(q.prompt.text)![1])));
      },
      'F03.risk-removed-by-holding-both': (q) => {
        const [w] = row(q, 'Share of the money');
        const [a, b] = row(q, 'Standard deviation');
        return (w * a + (100 - w) * b) / 100 - Math.sqrt(variance(w / 100, a, b, row(q, 'Covariance of the two')[0]));
      },
      'F03.risk-of-a-mix-in-a-special-case': (q) => {
        const [w, a, b] = pc(q) as [number, number, number];
        return Math.sqrt(variance(w / 100, a, b, (/of \+1/.test(q.prompt.text) ? 1 : -1) * a * b));
      },
      'F03.mix-that-removes-all-risk': (q) => {
        const [a, b] = row(q, 'Standard deviation');
        const w = b / (a + b);
        expect(variance(w, a, b, -a * b)).toBeCloseTo(0, 9);
        const [x, y] = row(q, 'Expected return');
        return w * x + (1 - w) * y;
      },
      'F03.which-of-four-mixes-is-dominated': (q) => {
        const bad = rows(q).filter((r) => rows(q).some((o) => o !== r && s(o[1]) >= s(r[1]) && s(o[2]) <= s(r[2])));
        expect(bad.length).toBe(1);
        return `Portfolio ${bad[0]![0]}`;
      },
      'F03.share-of-money-in-the-safest-mix': (q) => {
        const [a, b] = row(q, 'Standard deviation');
        const cov = row(q, 'Covariance of the two')[0];
        // Search every hundredth of a percent.
        let [best, least] = [0, Infinity];
        for (let i = 0; i <= 10_000; i++) {
          const v = variance(i / 10_000, a, b, cov);
          if (v < least) [best, least] = [i / 100, v];
        }
        expect(Math.abs(n(answerOf(q)) - best)).toBeLessThan(0.011);
        return ((b * b - cov) / (a * a + b * b - 2 * cov)) * 100;
      },
      'F03.correlation-that-explains-the-risk-of-a-mix': (q) => {
        const [a, b] = pc(q) as [number, number];
        const r = n(answerOf(q));
        expect(variance(0.5, a, b, r * a * b)).toBeCloseTo(cap(q, /portfolio is ([\d.]+) in/), 1);
        return r;
      },
      'F03.market-part-of-the-risk': (q) => cap(q, /market is (0\.\d+)/) ** 2 * 100,
      'F03.risk-that-spreading-can-remove': (q) => pc(q)[0]! ** 2 - (beta(q) * pc(q)[1]!) ** 2,
      'F03.beta-from-a-covariance': (q) => cap(q, /covariance of ([\d.]+),/) / pc(q)[1]! ** 2,
      'F03.move-of-a-share-for-a-move-of-the-market': (q) => beta(q) * pc(q)[0]!,
      'F03.beta-from-a-correlation': (q) => (cap(q, /correlation of (\d\.\d)/) * pc(q)[0]!) / pc(q)[1]!,
      'F03.beta-of-a-whole-portfolio': (q) => {
        const [m, b] = [c(q, 1), rows(q).map((r) => Number(r[2]) || 0)];
        return total(m.map((x, i) => x * b[i]!)) / total(m);
      },
      'F03.beta-from-the-returns-of-past-years': (q) => together(c(q, 1), c(q, 2)) / together(c(q, 2), c(q, 2)),
      'F03.required-return-with-the-premium-given': (q) => pc(q)[0]! + beta(q) * pc(q)[1]!,
      'F03.priced-too-high-or-too-low': (q) => {
        const [f, m, e] = pc(q) as [number, number, number];
        const gap = Math.round((e - f - beta(q) * (m - f)) * 100) / 100;
        return `${gap > 0 ? 'Underpriced' : 'Overpriced'}: it offers ${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'point' : 'points'} ${gap > 0 ? 'more' : 'less'} than required`;
      },
      'F03.risk-free-rate-behind-two-fair-shares': (q) => {
        const [a, b] = pc(q) as [number, number];
        const [x, y] = [cap(q, /A has a beta of (\d\.\d)/), cap(q, /B has a beta of (\d\.\d)/)];
        return a - (x * (b - a)) / (y - x);
      },
      'F03.fair-price-for-one-year-of-holding': (q) => {
        const [f, m] = pc(q) as [number, number];
        const [d, end] = rs(q) as [number, number];
        const need = f + beta(q) * (m - f);
        const price = n(answerOf(q));
        expect(((end + d - price) / price) * 100).toBeCloseTo(need, 1);
        return (d + end) / (1 + need / 100);
      },
      'F03.share-with-the-highest-alpha': (q) => {
        const [f, m] = pc(q) as [number, number];
        const gaps = rows(q).map((r) => s(r[2]) - (f + s(r[1]) * (m - f)));
        return `Share ${rows(q)[gaps.indexOf(Math.max(...gaps))]![0]}`;
      },
      'F03.return-on-the-capital-market-line': (q) => {
        const [f, m, sd, x] = c(q, 1) as [number, number, number, number];
        return f + ((m - f) * x) / sd;
      },
    },
  });
  financeChecks(templates, pack);

  it('past returns come as a sample and as a population', () => {
    const forms = new Set(Array.from({ length: 40 }, (_, i) => /sample/.test(build<McqQuestion>(templates, 'F03.risk-from-the-returns-of-past-years', i + 1).prompt.text)));
    expect(forms.size).toBe(2);
  });
  it('a gap between two rates is given in points, and not in percent', () => {
    for (const id of ['F03.priced-too-high-or-too-low', 'F03.share-with-the-highest-alpha']) {
      for (let i = 1; i <= 40; i++) expect(JSON.stringify(build<McqQuestion>(templates, id, i))).not.toMatch(/% (more|less) than/);
    }
  });
  it('dear and cheap shares both come up', () => {
    const forms = new Set(Array.from({ length: 40 }, (_, i) => answerOf(build<McqQuestion>(templates, 'F03.priced-too-high-or-too-low', i + 1)).split(':')[0]));
    expect(forms.size).toBe(2);
  });
});
