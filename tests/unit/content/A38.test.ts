import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A38.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A38';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion) => rows(q).map((r) => n(r[1]));

describe('A38 final accounts with adjustments: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A38.stock-counted-late': (q) => {
        const [count = NaN, bought = NaN, sold = NaN] = col(q);
        return count - bought + sold - sold * ((pc(q)[0] ?? NaN) / 100);
      },
      'A38.loss-after-salvage-and-claim': (q) => {
        const [price = NaN, salvage = NaN, claim = NaN] = rs(q);
        return (price * 100) / (100 + (pc(q)[0] ?? NaN)) - salvage - claim;
      },
      'A38.own-goods-entered-as-a-sale': (q) => {
        const [cost = NaN, price = NaN, , gross = NaN] = rs(q);
        return gross - (price - cost);
      },
      'A38.expense-prepaid-at-both-ends': (q) => {
        const [paid = NaN, start = NaN, end = NaN] = col(q);
        return paid - (end - start);
      },
      'A38.interest-still-owed': (q) => {
        const [loan = NaN, paid = NaN] = rs(q);
        const from = new Date(`${/taken on (\d+ \w+ 2025)/.exec(q.prompt.text)?.[1]} UTC`);
        const months = 3 + 12 - from.getUTCMonth();
        return (loan * (pc(q)[0] ?? NaN) * months) / 1200 - paid;
      },
      'A38.debtors-after-two-provisions': (q) => {
        const [all = NaN, , bad = NaN] = rs(q);
        const [p = NaN, d = NaN] = pc(q);
        const good = all - bad;
        const sure = good - (good * p) / 100;
        return sure - (sure * d) / 100;
      },
      'A38.debtors-that-are-not-debtors': (q) => ((rs(q)[0] ?? NaN) - col(q).reduce((a, b) => a + b, 0)) * (19 / 20),
      'A38.commission-of-two-managers': (q) => {
        const [a = NaN, b = NaN] = pc(q);
        const left = ((rs(q)[0] ?? NaN) * (100 - a)) / 100;
        return (left * b) / (100 + b);
      },
      'A38.net-profit-from-the-commission': (q) => {
        const fee = rs(q)[0] ?? NaN;
        const rate = pc(q)[0] ?? NaN;
        return q.prompt.text.includes('net profit after charging') ? (fee * 100) / rate : (fee * (100 - rate)) / rate;
      },
      'A38.cost-of-goods-made-with-scrap': (q) => {
        const [m = NaN, w = NaN, f = NaN, , open = NaN, close = NaN, scrap = NaN] = col(q);
        return m + w + f + (open - close) - scrap;
      },
      'A38.profit-inside-closing-stock': (q) => ((rs(q)[0] ?? NaN) * (pc(q)[0] ?? NaN)) / (100 + (pc(q)[0] ?? NaN)),
      'A38.change-in-the-stock-provision': (q) => {
        const [open = NaN, close = NaN] = rs(q).map((x) => x - (x * 100) / (100 + (pc(q)[0] ?? NaN)));
        expect(q.prompt.text.includes('is charged')).toBe(close > open);
        return Math.abs(close - open);
      },
      'A38.net-profit-of-a-maker': (q) => {
        const [factory = NaN, gross = NaN, spent = NaN, was = NaN, now = NaN] = col(q);
        return factory + gross - spent - (now - was);
      },
      'A38.stock-behind-an-overdraft': (q) => ((rs(q)[0] ?? NaN) * 100) / (100 - (pc(q)[0] ?? NaN)),
      'A38.machine-taken-in-exchange': (q) => {
        const [cash = NaN, price = NaN, book = NaN, draft = NaN] = rs(q);
        return draft + cash - (book - (price - cash));
      },
      'A38.draft-profit-put-right': (q) => {
        const [own = NaN, price = NaN, cost = NaN, bill = NaN, ahead = NaN] = col(q);
        return (rs(q)[0] ?? NaN) + own - (price - cost) - bill + ahead;
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'A38.goods-that-left-without-a-sale', seed);
      if (/proprietor/.test(q.prompt.text)) expect(answerOf(q)).toContain('drawings');
      if (/stolen|spoils|breaks/.test(q.prompt.text)) expect(answerOf(q)).toContain('Credit the Trading Account');
      if (/may return|on trial|sale or return/.test(q.prompt.text)) expect(answerOf(q)).toContain('closing stock');
      const w = build<McqQuestion>(templates, 'A38.which-profit-is-wrong', seed);
      if (/Purchases\.$|in purchases\.|closing stock/.test((w.prompt.text.split('\n')[0] ?? ''))) expect(answerOf(w), w.prompt.text).toContain('by the same amount');
    }
  });

  it('one question of three kinds, worked by hand', () => {
    const q = build<McqQuestion>(templates, 'A38.commission-of-two-managers', 1);
    expect(rs(q)[0]).toBe(1_47_000);
    expect(answerOf(q)).toBe('₹ 6,440'); // 1,47,000 − 11,760 = 1,35,240; × 5 ÷ 105
    const d = build<McqQuestion>(templates, 'A38.draft-profit-put-right', 1);
    expect(at(d, 'Insurance paid for the next year, charged in full')).toBe(4500);
    expect(answerOf(d)).toBe('₹ 1,50,500'); // 1,74,000 + 3,500 − 9,000 − 22,500 + 4,500
    const x = build<McqQuestion>(templates, 'A38.machine-taken-in-exchange', 1);
    expect(cap(x, /priced at ₹ ([\d,]+)/)).toBe(1_09_000);
    expect(answerOf(x)).toBe('₹ 1,51,000');
  });
});
