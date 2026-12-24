import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U22.pack';
import { templates } from '@/generators/U/U22';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const cellOf = (q: McqQuestion, label: string) => n(rowsOf(q).find((r) => r[0]!.startsWith(label))?.[1]);
const money = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]*\d)/g)].map((m) => n(m[1]));

describe('U22 audit of societies and local bodies: templates', () => {
  theorySuite(templates, pack, {
    'U22.shares-above-the-limit': (q) => {
      const [capital] = money(q) as [number];
      // Under the Act of 1912 a second limit of ₹ 1,000 would bind, so the case names a multi-State society.
      expect(q.prompt.text).toContain('a multi-State society');
      return rowsOf(q).map((r) => n(r[1])).filter((v) => v * 5 > capital).reduce((t, v) => t + v - 0.2 * capital, 0);
    },
    'U22.provision-on-overdue-loans': (q) => {
      let need = 0;
      for (const [, loan, rate] of rowsOf(q)) need += (n(loan) / 100) * n(rate!.replace('%', ''));
      return need - money(q)[0]!;
    },
    'U22.what-is-left-for-the-members': (q) => {
      const [profit, interest, short] = money(q) as [number, number, number];
      expect(q.prompt.text).toMatch(/was in profit in each of them|made a loss in one of them/);
      const net = profit - interest - short;
      // The rehabilitation fund of section 63A: 1%, at most ₹ 1 crore, after three years of profit.
      const fund = /was in profit in each of them/.test(q.prompt.text) ? Math.min(net / 100, 10_000_000) : 0;
      return net - net / 4 - net / 10 - net / 100 - fund;
    },
    'U22.tax-that-is-not-accounted-for': (q) => cellOf(q, 'Unpaid') + cellOf(q, 'Charged') - (cellOf(q, 'Waived') + cellOf(q, 'Paid in') + cellOf(q, 'List')),
    'U22.what-is-left-of-the-grant': (q) => money(q)[0]! + cellOf(q, 'Interest') - cellOf(q, 'Wells'),
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U22.which-e-was-missed', /at the retail price|for half/, /^Economy/],
      ['U22.which-e-was-missed', /stand idle|leaks/, /^Efficiency/],
      ['U22.which-e-was-missed', /dengue|toilets/i, /^Effectiveness/],
      ['U22.which-e-was-missed', /power ends|without the tender/, /^None/],
      ['U22.which-kind-of-public-audit', /balance sheet|yearly accounts/, /^Financial/],
      ['U22.which-kind-of-public-audit', /sanctioned by|tenders/, /regularity/],
      ['U22.which-kind-of-public-audit', /farmhouse|Was this wise/, /propriety/],
      ['U22.which-kind-of-public-audit', /number of cases/, /^Performance/],
      ['U22.has-the-society-overstepped', /ten times/, /₹ 3 lakh above/],
      ['U22.debts-and-values', /Fertiliser/, /₹ 4\.5 lakh/],
      ['U22.has-the-society-overstepped', /fixed deposits of ₹ 3 crore/, /voting members only/],
      ['U22.has-the-society-overstepped', /shares of ₹ 3,000/, /₹ 1,000 is broken/],
      ['U22.which-law-and-which-auditor', /has guaranteed a loan/, /^No, .*₹ 1,000/],
    ];
    const seen = new Set<string>();
    for (const [id, words, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (words.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });
});
