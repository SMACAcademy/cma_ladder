import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V26.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V26';
import { answerOf, build, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const all = (s: string) => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
const text = (q: McqQuestion) => all(q.prompt.text);
const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹,%+\s]/g, '').replace('−', '-'))));
const col = (q: McqQuestion, k: number) => cells(q).map((r) => r[k]!);
const root = (x: number, n: number) => (Math.exp(Math.log(x) / n) - 1) * 100;

describe('V26 Judging a mutual fund: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V26.compound-growth-between-two-days': (q) => { const [a, , b, y] = text(q) as [number, number, number, number]; return root(b / a, y); },
      'V26.average-or-lowest-rolling-return': (q) => { const v = col(q, 1); const r = [0, 1, 2].map((i) => root(v[i + 3]! / v[i]!, 3)); return q.prompt.text.includes('the lowest') ? Math.min(...r) : (r[0]! + r[1]! + r[2]!) / 3; },
      'V26.share-of-rolling-periods-ahead': (q) => { const [s, b] = [col(q, 1), col(q, 2)]; let k = 0; for (let i = 0; i + 1 < s.length; i++) if ((1 + s[i]! / 100) * (1 + s[i + 1]! / 100) > (1 + b[i]! / 100) * (1 + b[i + 1]! / 100)) k++; return (k / (s.length - 1)) * 100; },
      'V26.lead-over-the-index-with-dividends': (q) => { const [own, a, b, d] = text(q) as [number, number, number, number]; const x = own - ((b - a) / a) * 100 - (d / a) * 100; expect(answerOf(q).startsWith('−')).toBe(x < 0); return Math.abs(x); },
      'V26.what-a-lead-over-the-index-is-worth': (q) => { const [y, a, b, sum] = text(q) as [number, number, number, number]; return Math.round(sum * (Math.exp(y * Math.log(1 + a / 100)) - Math.exp(y * Math.log(1 + b / 100)))); },
      'V26.largest-fall-from-a-peak': (q) => { let [top, worst] = [0, 0]; for (const x of col(q, 1)) { top = Math.max(top, x); worst = Math.max(worst, (top - x) / top); } return worst * 100; },
      'V26.rise-needed-after-a-fall': (q) => { const [f, up] = text(q) as [number, number]; const now = (100 - f) * (1 + up / 100); return ((100 - now) / now) * 100; },
      'V26.scheme-that-passes-all-limits': (q) => { const [, sd, index, years] = [0, text(q)[1]!, text(q)[2]!, text(q)[3]!]; const fall = text(q)[0]!; const ok = q.prompt.tables![0]!.rows.filter((_, i) => { const r = cells(q)[i]!; return r[3]! <= fall && r[4]! <= sd && root(r[2]! / r[1]!, years) > index; }); expect(ok).toHaveLength(1); return ok[0]![0]!; },
      'V26.yearly-tracking-error-from-short-periods': (q) => { const s = text(q)[1]!; return s * Math.sqrt(all(q.conventions[0]!)[0]!); },
      'V26.lag-that-costs-and-cash-do-not-explain': (q) => { const [fund, index, cost, cash, rate] = text(q) as [number, number, number, number, number]; return index - fund - cost - (cash * (index - rate)) / 100; },
      'V26.portfolio-turnover-of-a-year': (q) => { const [a, b, x, y] = text(q) as [number, number, number, number]; return Math.min(x, y) / ((a + b) / 2); },
      'V26.costs-of-trading-behind-the-return': (q) => { const [g, e, t, d] = text(q) as [number, number, number, number]; return g - e - 2 * t * d; },
      'V26.expense-ratio-that-makes-two-schemes-equal': (q) => { const [a, b, y, g] = text(q) as [number, number, number, number]; return g - root(b / a, y); },
      'V26.fair-value-of-a-share-without-trades': (q) => { const v = col(q, 1); const [eps, pe] = text(q) as [number, number]; const worth = (v[0]! + v[1]! - v[2]! - v[3]!) / (v[0]! / 10); return ((worth + (eps * pe) / 4) / 2) * 0.9; },
      'V26.bond-by-the-prices-of-two-agencies': (q) => { const v = text(q); return (v[0]! * (v[3]! + v[4]!)) / 200; },
      'V26.three-shares-valued-by-their-trades': (q) => { const r = cells(q); const days = q.prompt.tables![0]!.rows.map((x) => all(x[4]!)[0] ?? 0); expect(days[1]!).toBeLessThanOrEqual(30); expect(days[2]!).toBeGreaterThan(30); return r[0]![1]! * r[0]![2]! + r[1]![1]! * r[1]![2]! + r[2]![1]! * text(q)[0]!; },
      'V26.assets-at-which-the-manager-breaks-even': (q) => { const [fee, own, fixed, want] = text(q) as [number, number, number, number]; return ((fixed + want) / (fee - own)) * 100; },
      'V26.fee-after-a-fall-and-withdrawals': (q) => { const [a, fee, spend, f, out] = text(q) as [number, number, number, number, number]; const p = (x: number) => (x * fee) / 100 - spend; return (1 - p(a * (1 - f / 100) * (1 - out / 100)) / p(a)) * 100; },
    },
  });
  financeChecks(templates, pack);

  it('leads over the index come out on both sides of nil', () => {
    const signs = new Set<boolean>();
    for (let seed = 1; seed <= 300; seed++) signs.add(answerOf(build<McqQuestion>(templates, 'V26.lead-over-the-index-with-dividends', seed)).startsWith('−'));
    expect(signs.size).toBe(2);
  });
});
