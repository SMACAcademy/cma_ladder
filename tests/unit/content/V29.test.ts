import { describe } from 'vitest';
import { pack } from '@/content/V/V29.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V29';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const flat = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[₹%,\s]/g, ''));
const col = (q: McqQuestion, i: number, t = 0) => q.prompt.tables![t]!.rows.map((r) => flat(r[i]));
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const r0 = (q: McqQuestion) => cap(q, /correlation of (0\.\d+)/);
const minus = (q: McqQuestion, re: RegExp) => flat(re.exec(q.prompt.text)![1]);
/** The lowest variance of a mixture, found by walking from one share to the other. */
const lowest = (a: number, b: number, r: number) => {
  const v = (w: number) => (w * a) ** 2 + ((1 - w) * b) ** 2 + 2 * w * (1 - w) * r * a * b;
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 200; i++) { const [x, y] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (v(x) < v(y)) hi = y; else lo = x; }
  return Math.sqrt(v((lo + hi) / 2));
};

describe('V29 diversification: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V29.variance-of-an-equal-spread': (q) => {
        const [k, v, c] = [cap(q, /holds (\d+)/), cap(q, /variances is (\d+)/), cap(q, /them is (\d+)/)];
        return c + (v - c) / k;
      },
      'V29.risk-of-a-fund-of-equal-holdings': (q) => {
        const [s, k] = [pc(q)[0]!, cap(q, /fund of (\d+)/)];
        return Math.sqrt((s * s) / k + r0(q) * s * s * (1 - 1 / k));
      },
      'V29.risk-that-no-spreading-removes': (q) => {
        const s = pc(q)[0]!;
        const big = 1e12;
        return s * Math.sqrt((1 + (big - 1) * r0(q)) / big);
      },
      'V29.fewest-holdings-for-a-goal': (q) => {
        const [s, goal] = pc(q) as [number, number];
        const risk = (k: number) => s * Math.sqrt((1 + (k - 1) * r0(q)) / k);
        return Array.from({ length: 200 }, (_, i) => i + 1).find((k) => risk(k) <= goal + 1e-9)!;
      },
      'V29.fall-of-the-variance-from-more-holdings': (q) => {
        const [v, c, a, b] = [cap(q, /variance of (\d+) and/), cap(q, /covariance of (\d+)/), cap(q, /from (\d+)/), cap(q, /shares to (\d+)/)];
        return (v / a + c * (1 - 1 / a)) - (v / b + c * (1 - 1 / b));
      },
      'V29.average-correlation-behind-a-fund': (q) => {
        const [k, s, f] = [cap(q, /holds (\d+)/), ...pc(q)] as [number, number, number];
        return ((f * f * k * k - k * s * s) / (k * (k - 1)) / (s * s));
      },
      'V29.lowest-risk-that-any-correlation-allows': (q) => {
        const [w, a, b] = pc(q) as [number, number, number];
        return Math.abs(w * a - (100 - w) * b) / 100;
      },
      'V29.sure-gain-over-the-bank-in-rupees': (q) => {
        const [e, s] = [col(q, 1), col(q, 2)];
        const w = s[1]! / add(s);
        // This mixture has no swing left.
        if (Math.abs(w * s[0]! - (1 - w) * s[1]!) > 1e-9) return -1;
        return rs(q)[0]! * ((w * e[0]! + (1 - w) * e[1]!) / 100 - pc(q)[0]! / 100);
      },
      'V29.risk-of-the-safest-mixture': (q) => lowest(pc(q)[0]!, pc(q)[1]!, minus(q, /correlation is (−?[\d.]+)\. /)),
      'V29.correlation-below-which-mixing-helps': (q) => pc(q)[0]! / pc(q)[1]!,
      'V29.partner-that-allows-the-lowest-risk': (q) => {
        const low = col(q, 1).map((s, i) => lowest(pc(q)[0]!, s, col(q, 2)[i]!));
        return q.prompt.tables![0]!.rows[low.indexOf(Math.min(...low))]![0]!;
      },
      'V29.money-behind-a-short-sale': (q) => {
        const [goal, e1, e2] = pc(q) as [number, number, number];
        // Own money at e1, and each borrowed rupee adds e1 − e2.
        return rs(q)[0]! * (1 + (goal - e1) / (e1 - e2));
      },
      'V29.year-of-a-portfolio-with-a-short-sale': (q) => {
        const [own, sold] = rs(q) as [number, number];
        const [a, b] = [minus(q, /returns (−?\d+)%/), minus(q, /% and .*? (−?\d+)%\. What/)];
        return (((own + sold) * a - sold * b) / own);
      },
      'V29.risk-with-a-short-sale': (q) => {
        const [x, w, a, b] = pc(q).map((v) => v / 100) as [number, number, number, number];
        const r = cap(q, /correlation is (0\.\d)/);
        // The own part of the first share, and what is left after the offset.
        return 100 * Math.hypot(w * a * Math.sqrt(1 - r * r), w * a * r - x * b);
      },
      'V29.least-risk-of-three-unrelated-shares': (q) => {
        const one = col(q, 1).map((s) => 1 / s ** 2);
        const k = q.prompt.tables![0]!.rows.findIndex((r) => q.prompt.text.includes(r[0]!));
        return (100 * one[k]!) / add(one);
      },
      'V29.weight-on-the-line-between-two-portfolios': (q) => {
        const [a, b, goal] = pc(q) as [number, number, number];
        const row = q.prompt.tables![0]!.rows.find((r) => q.prompt.text.includes(`weight does ${r[0]}`))!;
        const f = (b - goal) / (b - a);
        return f * n(row[1]) + (1 - f) * n(row[2]);
      },
      'V29.which-weights-have-the-least-risk': (q) => {
        const m = [1, 2, 3].map((i) => col(q, i));
        // The right weights give the same figure in every row.
        return q.options.find((o) => {
          const w = o.text.split(' / ').map((x) => n(x) / 100);
          const rows = m.map((r) => add(r.map((x, i) => x * w[i]!)));
          return Math.max(...rows) - Math.min(...rows) < 1e-6;
        })?.text ?? 'none';
      },
      'V29.covariances-to-be-estimated': (q) => {
        const k = cap(q, /of (\d+) securities/);
        return (k * k - k) / 2;
      },
      'V29.extra-estimates-for-a-wider-list': (q) => {
        const all = (k: number) => 2 * k + (k * (k - 1)) / 2;
        return all(cap(q, /to (\d+)\. How/)) - all(cap(q, /from (\d+)/));
      },
    },
  });
  intermediateChecks(templates, pack);
});
