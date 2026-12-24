import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A50.pack';
import { templates } from '@/generators/A/A50';
import { lastFirstYearEnd, latePenalty } from '@/generators/A/A50.shared';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const col = (q: McqQuestion, c = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[c]));

describe('A50 accounts of a limited liability partnership: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A50.share-without-an-agreement': (q) => cap(q, /profit of the year is ₹ ([\d,]+)/) / 3,
      'A50.contribution-still-to-be-paid': (q) => rs(q)[0]! - rs(q)[2]! - rs(q)[3]!,
      'A50.what-the-creditors-can-get': (q) => {
        // Debts met one by one until the money of the LLP and the unpaid contribution are used up.
        const [assets = NaN, debts = NaN, , agreed = NaN, paid = NaN] = rs(q);
        return Math.min(debts, assets + agreed - paid);
      },
      'A50.current-account-at-the-end': (q) => {
        const [given = NaN, open = NaN, month = NaN, share = NaN, drawn = NaN] = rs(q);
        return Math.round((given * pc(q)[0]!) / 100 + month * 12 + share + open - drawn);
      },
      'A50.profit-after-remuneration-and-tax': (q) => {
        const [all = NaN, given = NaN, month = NaN] = rs(q);
        const before = all - (given * pc(q)[0]!) / 100 - month * 12;
        return Math.round(before - (before * pc(q)[1]!) / 100);
      },
      'A50.partners-funds': (q) => {
        const [a = NaN, b = NaN, c = NaN, d = NaN, e = NaN, loan = NaN, tax = NaN] = col(q);
        return S(col(q)) - loan - tax - 2 * d + 0 * (a + b + c + e);
      },
      'A50.penalty-for-a-late-statement': (q) => {
        const each = latePenalty(cap(q, /(\d+) days/));
        return each.llp + each.partner * (q.prompt.text.includes('three') ? 3 : 2);
      },
      'A50.penalty-after-a-long-delay': (q) => {
        // Day by day, until the two maximum amounts are reached.
        let [llp, one] = [0, 0];
        for (let d = 1; d <= cap(q, /(\d+) days/); d++) {
          if (llp < 1_00_000) llp += 100;
          if (one < 50_000) one += 100;
        }
        return llp + one * (q.prompt.text.includes('three') ? 3 : 2);
      },
      'A50.profit-after-corrections': (q) => {
        const [draft = NaN, cost = NaN, worth = NaN, given = NaN, early = NaN, owed = NaN] = rs(q);
        return draft + worth - cost - given + early - owed;
      },
      'A50.total-of-the-balance-sheet': (q) => {
        // Assets before: all sources less drawings. Only the depreciation touches them.
        return S(col(q)) - 2 * col(q)[3]! - cap(q, /depreciation of ₹ ([\d,]+)/);
      },
      'A50.amount-due-to-a-former-partner': (q) => {
        const o = (/\d+(?::\d+)+/.exec(q.prompt.text)?.[0] ?? '').split(':').map(Number);
        const k = (q.prompt.tables?.[0]?.rows ?? []).findIndex((r) => r[0] === /\. (\w+) leaves/.exec(q.prompt.text)?.[1]);
        const [a = NaN, b = NaN, c = NaN] = rs(q);
        return Math.round(col(q, 2)[k]! + ((a + b - c) / S(o)) * o[k]!);
      },
    },
  });
  levelSuite(templates, pack);

  it('dates agree with a count of days', () => {
    const day = (s: string) => new Date(`${s} UTC`).getTime();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'A50.last-day-for-a-return', seed);
      const y = cap(q, /March (\d{4})/);
      const count = (day(answerOf(q)) - day(`31 March ${y}`)) / 86_400_000;
      expect(count).toBe(/Form 11/.test(q.prompt.text) ? 60 : /Form 8/.test(q.prompt.text) ? 213 : 183);

      const f = build<McqQuestion>(templates, 'A50.end-of-the-first-financial-year', seed);
      const start = day(/on (\d+ \w+ \d{4})/.exec(f.prompt.text)?.[1] ?? '');
      const years = (day(answerOf(f)) - start) / (365.25 * 86_400_000);
      // Never more than eighteen months, and more than six where the longer year is open.
      expect(years).toBeLessThan(1.51);
      expect(years).toBeGreaterThan(0.49);
    }
    expect([lastFirstYearEnd(9, 2025), lastFirstYearEnd(10, 2025)]).toEqual([2026, 2027]);
  });

  it('the limits of the penalty', () => {
    expect(latePenalty(100)).toEqual({ llp: 10_000, partner: 10_000 });
    expect(latePenalty(700)).toEqual({ llp: 70_000, partner: 50_000 });
    expect(latePenalty(5000)).toEqual({ llp: 1_00_000, partner: 50_000 });
  });
});
