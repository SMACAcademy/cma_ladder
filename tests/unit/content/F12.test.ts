import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F12.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F12';
import { answerOf, at, build, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => (q.prompt.tables?.[0]?.rows ?? []) as string[][];
/** A printed figure with its sign. */
const x = (q: Question, row: number, col: number) => Number(rows(q)[row]![col]!.replace('−', '-').replace(/[₹%,\s]/g, ''));
const score = (v: number) => `${v < 0 ? '−' : ''}${toDecimals(Math.round(Math.abs(v) * 100 + 1e-7) / 100, 2)}`;
const on = (q: Question, label: string, base: string) => at(q, label) / at(q, base);
const TA = 'Total assets';
const plural = (k: number) => `${k} point${k === 1 ? '' : 's'}`;

describe('F12 financial scores: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F12.z-from-five-ratios': (q) => [1.2, 1.4, 3.3, 0.6, 1].reduce((s, w, i) => s + w * x(q, i, 1), 0),
      'F12.z-from-the-accounts': (q) => 1.2 * on(q, 'Working capital', TA) + 1.4 * on(q, 'Retained earnings', TA) + 3.3 * on(q, 'Profit before interest and tax', TA) + 0.6 * on(q, 'Market value of equity', 'Total liabilities') + on(q, 'Sales', TA),
      'F12.z-of-an-unlisted-manufacturer': (q) => 0.717 * on(q, 'Working capital', TA) + 0.847 * on(q, 'Retained earnings', TA) + 3.107 * on(q, 'Profit before interest and tax', TA) + 0.42 * on(q, 'Book value of equity', 'Total liabilities') + 0.998 * on(q, 'Sales', TA),
      'F12.z-of-a-service-firm': (q) => 6.56 * on(q, 'Working capital', TA) + 3.26 * on(q, 'Retained earnings', TA) + 6.72 * on(q, 'Profit before interest and tax', TA) + 1.05 * on(q, 'Book value of equity', 'Total liabilities'),
      'F12.zone-of-a-score': (q) => {
        const z = Number(/a score of (\d\.\d\d)/.exec(q.prompt.text)![1]);
        const makes = /makes/.test(q.prompt.text);
        const [lo, hi] = !makes ? [1.1, 2.6] : /are not listed/.test(q.prompt.text) ? [1.23, 2.9] : [1.81, 2.99];
        return z < lo ? 'Distress zone' : z > hi ? 'Safe zone' : 'Grey zone';
      },
      'F12.market-value-at-the-distress-limit': (q) => {
        const z = Number(/is (\d\.\d\d)\./.exec(q.prompt.text)![1]);
        return Math.round(rs(q)[0]! - ((z - 1.81) * rs(q)[1]!) / 0.6);
      },
      'F12.profit-needed-for-the-safe-zone': (q) => {
        const z = Number(/Z-score is (\d\.\d{3})/.exec(q.prompt.text)![1]);
        return Math.round(rs(q)[1]! + ((2.99 - z) / 3.3) * rs(q)[0]!);
      },
      'F12.days-sales-in-receivables-index': (q) => x(q, 1, 2) / x(q, 0, 2) / (x(q, 1, 1) / x(q, 0, 1)),
      'F12.gross-margin-index': (q) => {
        const m = (c: number) => (x(q, 0, c) - x(q, 1, c)) / x(q, 0, c);
        return m(1) / m(2);
      },
      'F12.accruals-to-total-assets': (q) => (rs(q)[0]! - rs(q)[1]!) / rs(q)[3]!,
      'F12.m-score-and-warning': (q) => {
        const m = -4.84 + 0.528 + 0.404 + 0.115 - 0.172 - 0.327 + 0.92 * x(q, 0, 1) + 0.892 * x(q, 1, 1) + 4.679 * x(q, 2, 1);
        return `${score(m)}: ${m > -1.78 ? 'above −1.78, so a warning' : 'below −1.78, so no warning'}`;
      },
      'F12.points-for-profitability': (q) => plural(Number(x(q, 0, 2) > 0) + Number(x(q, 1, 2) > 0) + Number(x(q, 0, 2) > x(q, 0, 1)) + Number(x(q, 1, 2) > x(q, 0, 2))),
      'F12.f-score-of-a-company': (q) => {
        const up = (r: number) => Number(x(q, r, 2) > x(q, r, 1));
        const none = Number(q.prompt.text.includes('No new equity'));
        return plural(Number(x(q, 0, 2) > 0) + Number(x(q, 1, 2) > 0) + up(0) + Number(x(q, 1, 2) > x(q, 0, 2)) + (1 - up(2)) + up(3) + none + up(4) + up(5));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the M-score question asks for warnings and for none, and a loss turns up in the F-score', () => {
    const seen = new Set<boolean>();
    let losses = 0;
    for (let s = 1; s <= 60; s++) {
      seen.add(/so a warning/.test(answerOf(build<McqQuestion>(templates, 'F12.m-score-and-warning', s))));
      const f = build<McqQuestion>(templates, 'F12.f-score-of-a-company', s);
      if (x(f, 0, 2) < 0) losses++;
      expect(n(answerOf(f))).toBeLessThanOrEqual(9);
    }
    expect(seen.size).toBe(2);
    expect(losses).toBeGreaterThan(5);
  });
});
