import { describe } from 'vitest';
import { pack } from '@/content/V/V30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V30';
import { cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const flat = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[₹%,\s]/g, ''));
const col = (q: McqQuestion, i: number) => q.prompt.tables![0]!.rows.map((r) => flat(r[i]));
const names = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r[0]!);
const rho = (q: McqQuestion) => flat(/correlation (?:is|of) (−?[\d.]*\d)/.exec(q.prompt.text)?.[1] ?? '0');
const risk = (w: number, s: readonly number[], r: number) => Math.sqrt((w * s[0]!) ** 2 + ((1 - w) * s[1]!) ** 2 + 2 * w * (1 - w) * r * s[0]! * s[1]!);
/** The weight in per cent with the steepest line, found by walking. */
const steepest = (e: readonly number[], s: readonly number[], r: number, rf: number) => {
  const k = (w: number) => (w * e[0]! + (1 - w) * e[1]! - rf) / risk(w, s, r);
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 200; i++) { const [x, y] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (k(x) > k(y)) hi = y; else lo = x; }
  return 50 * (lo + hi);
};

describe('V30 efficient frontier: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V30.efficient-ones-of-six': (q) => {
        const [e, s] = [col(q, 1), col(q, 2)];
        const good = names(q).filter((_, i) => e.every((x, j) => j === i || x < e[i]! || s[j]! > s[i]! || (x === e[i] && s[j] === s[i])));
        return `${good.slice(0, -1).join(', ')} and ${good.at(-1)}`;
      },
      'V30.mixture-with-the-same-return': (q) => {
        const e = col(q, 1);
        return risk((e[1]! - pc(q)[0]!) / (e[1]! - e[0]!), col(q, 2), rho(q));
      },
      'V30.portfolio-with-the-highest-utility': (q) => {
        const u = col(q, 1).map((e, i) => e - col(q, 2)[i]! ** 2 / cap(q, /tolerance of (\d+)/));
        return names(q)[u.indexOf(Math.max(...u))]!;
      },
      'V30.tolerance-at-which-two-funds-are-equal': (q) => {
        const [e1, s1, e2, s2] = pc(q) as [number, number, number, number];
        return ((s2 - s1) * (s2 + s1)) / (e2 - e1);
      },
      'V30.best-part-in-a-risky-fund': (q) => {
        const [rf, e, s] = pc(q) as [number, number, number];
        const u = (y: number) => y * (e - rf) - (y * s) ** 2 / cap(q, /tolerance is (\d+)/);
        let [lo, hi] = [0, 2];
        for (let i = 0; i < 200; i++) { const [x, y] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3]; if (u(x) > u(y)) hi = y; else lo = x; }
        return 50 * (lo + hi);
      },
      'V30.best-single-fund-beside-a-deposit': (q) => {
        const rf = cap(q, /deposit at (\d+)%/);
        const k = col(q, 1).map((e, i) => (e - rf) / col(q, 2)[i]!);
        return names(q)[k.indexOf(Math.max(...k))]!;
      },
      'V30.more-return-at-the-same-risk': (q) => {
        const [e1, s1, , s2, rf] = pc(q) as [number, number, number, number, number];
        return rf + ((e1 - rf) / s1) * s2;
      },
      'V30.weight-in-the-best-risky-mixture': (q) => steepest(col(q, 1), col(q, 2), rho(q), cap(q, /borrowed at (\d+)%/)),
      'V30.best-mixture-of-unrelated-shares': (q) => steepest(col(q, 1), col(q, 2), 0, cap(q, /rate is (\d+)%/)),
      'V30.reward-for-risk-of-a-mixture': (q) => {
        const [w, , rf] = pc(q) as [number, number, number];
        const e = col(q, 1);
        return ((w * e[0]! + (100 - w) * e[1]!) / 100 - rf) / risk(w / 100, col(q, 2), rho(q));
      },
      'V30.risk-for-a-wanted-return': (q) => {
        const [rf, m, s, goal] = pc(q) as [number, number, number, number];
        return ((goal - rf) / (m - rf)) * s;
      },
      'V30.safe-rate-behind-two-efficient-portfolios': (q) => {
        const [e1, s1, e2, s2] = pc(q) as [number, number, number, number];
        return e1 - ((e2 - e1) / (s2 - s1)) * s1;
      },
      'V30.points-below-the-capital-market-line': (q) => {
        const [rf, m, s, e, sp] = pc(q) as [number, number, number, number, number];
        return rf + ((m - rf) / s) * sp - e;
      },
      'V30.money-to-lend-for-a-wanted-risk': (q) => {
        const [, s, , goal] = pc(q) as [number, number, number, number];
        return rs(q)[0]! - (rs(q)[0]! * goal) / s;
      },
      'V30.loan-for-a-wanted-return': (q) => {
        const [goal, m, , rf] = pc(q) as [number, number, number, number];
        return rs(q)[0]! * ((goal - rf) / (m - rf) - 1);
      },
      'V30.bad-year-with-a-loan': (q) => {
        const [own, loan] = rs(q) as [number, number];
        const [i, fall] = pc(q) as [number, number];
        return ((own + loan) * fall + loan * i) / own;
      },
      'V30.return-with-a-dearer-loan': (q) => {
        const [, loan, e, s, goal] = pc(q) as [number, number, number, number, number];
        return (goal / s) * e - (goal / s - 1) * loan;
      },
      'V30.best-return-with-two-rates': (q) => {
        const [lending, loan, goal] = pc(q) as [number, number, number];
        return Math.max(...col(q, 1).map((e, i) => { const y = goal / col(q, 2)[i]!; return y * e + (1 - y) * (y > 1 ? loan : lending); }));
      },
      'V30.highest-loan-rate-that-still-pays': (q) => {
        const [s2, e2, e1, s1] = pc(q) as [number, number, number, number];
        return ((s2 / s1) * e1 - e2) / (s2 / s1 - 1);
      },
    },
  });
  intermediateChecks(templates, pack);
});
