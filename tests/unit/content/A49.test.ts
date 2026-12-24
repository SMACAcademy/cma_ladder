import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A49.pack';
import { templates } from '@/generators/A/A49';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const ratio = (q: McqQuestion) => (/\d+(?::\d+)+/.exec(q.prompt.text)?.[0] ?? '').split(':').map(Number);
const tab = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, c = 1) => tab(q).map((r) => n(r[c]));
/** The wrong options with their mistakes, as printed. */
const wrongOnes = (q: McqQuestion) => (q.errors ?? []).map((e) => ({ mistake: e.mistake, value: n(q.options.find((o) => o.id === e.value)?.text) }));

describe('A49 sale of a firm to a company: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A49.consideration-by-payments': (q) => cap(q, /firm ([\d,]+) equity/) * cap(q, /issue price of ₹ (\d+)/) + cap(q, /, ([\d,]+) debentures/) * 100 + cap(q, /₹ ([\d,]+) in cash/),
      'A49.consideration-by-net-assets': (q) => {
        const [land = NaN, plant = NaN, stock = NaN, debts = NaN, , , owed = NaN] = col(q);
        const [a = NaN, b = NaN, c = NaN, d = NaN] = pc(q);
        return Math.round(land * (1 + a / 100) + plant * (1 - b / 100) + stock + debts * (1 - c / 100) - owed * (1 - d / 100));
      },
      'A49.securities-premium': (q) => rs(q)[0]! - rs(q)[1]! - cap(q, /by ([\d,]+) equity/) * rs(q)[2]!,
      'A49.composition-of-the-price': (q) => {
        const p = rs(q)[0]!;
        return Math.round(p * (1 - cap(q, /settles (\d)\//) / cap(q, /settles \d\/(\d)/) - pc(q)[0]! / 100));
      },
      'A49.issue-price-of-a-share': (q) => {
        const [a = NaN, d = NaN, avg = NaN, cash = NaN] = rs(q);
        const good = cap(q, /at (\d) years/) * (avg - ((a - d) * pc(q)[0]!) / 100);
        return Math.round((a - d + good - cash) / cap(q, /gives ([\d,]+) equity/));
      },
      'A49.result-of-the-sale': (q) => {
        // Net assets after less before; the loan and its payment fall out.
        const [a = NaN, d = NaN, inv = NaN, loan = NaN] = col(q);
        const [price = NaN, sold = NaN, cost = NaN] = rs(q);
        const change = price + sold - cost - loan - (a - d + inv - loan);
        expect(q.prompt.text.includes('is the loss')).toBe(change < 0);
        return Math.abs(change);
      },
      'A49.cash-to-close-a-capital-account': (q) => {
        const names = [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
        const f = ratio(q)[names.indexOf(/cash does (\w+)/.exec(q.prompt.text)?.[1] ?? '')]! / S(ratio(q));
        const [gain = NaN, , price = NaN, k = NaN] = rs(q);
        return Math.round(k + f * (gain - cap(q, /receives ([\d,]+) equity/) * price));
      },
      'A49.opening-balance-sheet-of-the-company': (q) => {
        const [price = NaN, value = NaN, debts = NaN, paid = NaN, cash = NaN] = rs(q);
        return value + (price - value + debts) + cash - paid;
      },
      'A49.equity-in-the-profit-ratio': (q) => {
        const [c, o] = [col(q), ratio(q)];
        // Issue shares unit by unit while every claim can pay for them.
        let level = 0;
        while (o.every((x, i) => (level + 1000) * x <= c[i]!)) level += 1000;
        return level * S(o);
      },
      'A49.debtors-collected-for-the-firm': (q) => {
        const [, , got = NaN, paid = NaN] = rs(q);
        return Math.round(got - paid - (got * pc(q)[0]!) / 100 - (paid * pc(q)[1]!) / 100);
      },
    },
  });
  levelSuite(templates, pack);

  it('answers in words agree with a second working', () => {
    const agreed = new Set<boolean>();
    for (let seed = 1; seed <= 200; seed++) {
      const g = build<McqQuestion>(templates, 'A49.goodwill-or-capital-reserve', seed);
      const [price = NaN, , value = NaN, debts = NaN] = rs(g);
      expect(n(/₹ ([\d,]+)/.exec(answerOf(g))?.[1]) * (answerOf(g).startsWith('Goodwill') ? 1 : -1)).toBe(price + debts - value);

      const t = build<McqQuestion>(templates, 'A49.one-price-seen-from-two-sides', seed);
      const [paid = NaN, books = NaN, own = NaN] = rs(t);
      const [firm = '', company = ''] = answerOf(t).split(';');
      expect(n(/₹ ([\d,]+)/.exec(firm)?.[1]) * (firm.includes('profit') ? 1 : -1) + books).toBe(paid);
      expect(n(/₹ ([\d,]+)/.exec(company)?.[1]) * (company.includes('goodwill') ? 1 : -1) + own).toBe(paid);

      const s = build<McqQuestion>(templates, 'A49.number-of-shares-issued', seed);
      expect(n(/^([\d,]+)/.exec(answerOf(s))?.[1]) * rs(s)[3]! + rs(s)[1]!).toBe(rs(s)[0]);

      // The text asks for a profit or for a loss, so no wrong option may come from the other side.
      const f = build<McqQuestion>(templates, 'A49.result-of-the-sale', seed);
      const [assets, owed, inv, loan] = col(f) as [number, number, number, number];
      const [paidFor, sold, cost] = rs(f) as [number, number, number];
      const res = paidFor + owed - assets + sold - inv - cost;
      const slips: Record<string, number> = {
        'Debited the payment of the loan, but did not credit its book value.': res - loan, 'Credited the loan, but forgot that it was paid.': res + loan,
        'Left out the expenses.': res + cost, 'Left out the investments.': res + inv - sold, 'Forgot to credit the creditors.': res - owed,
      };
      expect(wrongOnes(f).length).toBeGreaterThanOrEqual(3);
      for (const { mistake, value } of wrongOnes(f)) expect(value * Math.sign(res), mistake).toBe(slips[mistake]);

      const h = build<McqQuestion>(templates, 'A49.shares-for-a-partner', seed);
      const byCapital = h.prompt.text.includes('agreed to divide the shares in the ratio of the capitals');
      const key = byCapital ? tab(h).map((r) => n(r[1])) : ratio(h);
      const i = tab(h).findIndex((r) => r[0] === /does (\w+) receive/.exec(h.prompt.text)?.[1]);
      expect(n(/^([\d,]+)/.exec(answerOf(h))?.[1]) / cap(h, /firm ([\d,]+) equity/)).toBeCloseTo(key[i]! / S(key), 9);
      agreed.add(byCapital);

      const w = build<McqQuestion>(templates, 'A49.where-does-it-go-on-the-sale', seed);
      if (/reserve in the last|Debit balance|handed/.test(w.prompt.text)) expect(answerOf(w)).toContain('Capital accounts');
      if (/as the price|premium/.test(w.prompt.text)) expect(answerOf(w)).toContain('company');
    }
    // Shares are asked both in the profit-sharing ratio and in an agreed ratio of capitals.
    expect(agreed.size).toBe(2);
  });
});
