import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V35.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V35';
import { answerOf, build, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const all = (s: string) => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
const text = (q: McqQuestion) => all(q.prompt.text);
const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹,%+\s]/g, '').replace('−', '-'))));
const col = (q: McqQuestion, k: number) => cells(q).map((r) => r[k]!);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = (xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + (x - mean(xs)) ** 2, 0) / (xs.length - 1));
type N5 = [number, number, number, number, number];
/** The size of a signed answer, after its sign has been compared. */
const signed = (q: McqQuestion, x: number) => { expect(answerOf(q).startsWith('−')).toBe(x < 0); return Math.abs(x); };

describe('V35 Measures of portfolio performance: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V35.sharpe-ratio-of-a-year-from-the-nav': (q) => { const [a, b, d, f, s] = text(q) as N5; return (((b + d) / a) * 100 - 100 - f) / s; },
      'V35.sharpe-ratio-from-beta-and-own-variance': (q) => { const t = q.prompt.text; const [beta, , own, m, sm, f] = text(q) as [...N5, number]; const a = Number(/alpha of (−?[\d.]+)%/.exec(t)![1]!.replace('−', '-')); const r = f + a + beta * (m - f); expect(r).toBeGreaterThan(f); return (r - f) / Math.sqrt((beta * sm) ** 2 + own); },
      'V35.sharpe-ratio-from-five-years': (q) => (mean(col(q, 1)) - text(q)[0]!) / sd(col(q, 1)),
      'V35.alpha-of-a-fund-over-a-year': (q) => { const [r, b, m, f] = text(q) as N5; return signed(q, r - f - b * (m - f)); },
      'V35.treynor-ratio-with-beta-from-a-correlation': (q) => { const [r, s, m, c, f] = text(q) as N5; return (r - f) / ((c * s) / m); },
      'V35.rupees-that-skill-has-added': (q) => { const [g, a, b, e, m, f] = text(q) as [...N5, number]; return ((g - e - f - b * (m - f)) * a) / 100; },
      'V35.beta-behind-alpha-and-treynor-ratio': (q) => { const [t, a, m, f] = text(q) as N5; return a / (t - m + f); },
      'V35.return-at-the-risk-of-the-market': (q) => { const [r, s, m, f] = text(q) as N5; return f + ((r - f) / s) * m; },
      'V35.lead-over-the-market-at-equal-risk': (q) => { const [r, s, m, sm, f] = text(q) as N5; return signed(q, f + ((r - f) * sm) / s - m); },
      'V35.rupees-more-than-the-index-at-its-risk': (q) => { const [x, m, sm, r, s, f] = text(q) as [...N5, number]; return Math.round((x * (f + ((r - f) * sm) / s - m)) / 100); },
      'V35.scatter-below-a-target': (q) => Math.sqrt(mean(col(q, 1).map((x) => Math.max(0, text(q)[0]! - x) ** 2))),
      'V35.sortino-ratio-from-five-years': (q) => { const t = text(q)[0]!; return (mean(col(q, 1)) - t) / Math.sqrt(mean(col(q, 1).map((x) => Math.max(0, t - x) ** 2))); },
      'V35.information-ratio-from-yearly-leads': (q) => { const d = cells(q).map((r) => r[1]! - r[2]!); return mean(d) / sd(d); },
      'V35.return-behind-an-information-ratio': (q) => { const [i, t, b] = text(q) as N5; return b + i * t; },
      'V35.years-until-a-record-proves-skill': (q) => { const [l, t] = text(q) as N5; const years = Number(((2 * t) / l) ** 2); expect(l).toBeCloseTo((2 * t) / Math.sqrt(years), 9); return years; },
      'V35.alpha-for-each-point-of-own-risk': (q) => { const [r, s, b, m, sm, f] = text(q) as [...N5, number]; return (r - f - b * (m - f)) / Math.sqrt(s * s - b * b * sm * sm); },
      'V35.fund-that-suits-this-holder': (q) => { const f = Number(/bring ([\d.]+)%/.exec(q.prompt.text)![1]); const k = q.prompt.text.includes('three hundred firms') ? 3 : 2; const r = cells(q); const v = r.map((x) => (x[1]! - f) / x[k]!); return q.prompt.tables![0]!.rows[v.indexOf(Math.max(...v))]![0]!; },
      'V35.part-of-the-return-paid-for-market-risk': (q) => { const [, b, m, f] = text(q) as N5; return b * (m - f); },
      'V35.return-asked-for-a-narrow-spread': (q) => { const [, s, b, m, sm, f] = text(q) as [...N5, number]; return (s / sm - b) * (m - f); },
      'V35.net-gain-from-the-choice-of-shares': (q) => { const [r, s, , m, sm, f] = text(q) as [...N5, number]; return signed(q, r - f - (s / sm) * (m - f)); },
      'V35.gain-on-the-average-money-at-work': (q) => { const [a, k, p, e] = text(q) as N5; const f = q.prompt.text.includes('took out') ? -p : p; return ((e - a - f) / (a + (f * (12 - k)) / 12)) * 100; },
      'V35.lead-of-the-manager-when-money-moves': (q) => { const v = text(q); const [a, m, f, e] = v as N5; const flow = q.prompt.text.includes('took out') ? -f : f; return signed(q, ((m / a) * (e / (m + flow)) - 1) * 100 - (v.at(-1)! - 100)); },
    },
  });
  financeChecks(templates, pack);

  it('both kinds of holder come up, and leads lie on both sides of nil', () => {
    const [kinds, signs] = [new Set<boolean>(), new Set<string>()];
    for (let seed = 1; seed <= 300; seed++) {
      kinds.add(build<McqQuestion>(templates, 'V35.fund-that-suits-this-holder', seed).prompt.text.includes('nothing else'));
      for (const id of ['V35.lead-over-the-market-at-equal-risk', 'V35.net-gain-from-the-choice-of-shares', 'V35.lead-of-the-manager-when-money-moves']) signs.add(`${id}${answerOf(build<McqQuestion>(templates, id, seed)).startsWith('−')}`);
    }
    expect([kinds.size, signs.size]).toEqual([2, 6]);
  });
});
