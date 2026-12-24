import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A39.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A39';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const col = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('A39 not-for-profit organisations: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A39.income-from-two-classes-of-members': (q) => {
        const [full = NaN, student = NaN, joined = NaN] = [cap(q, /had (\d+) ordinary/), cap(q, /and (\d+) student/), cap(q, /Another (\d+)/)].map(Number);
        const fee = rs(q)[0] ?? NaN;
        return full * fee + ((student + joined) * fee) / 2;
      },
      'A39.subscriptions-due-from-members': (q) => {
        const [got = NaN, , next = NaN, ahead = NaN, arrears = NaN] = col(q);
        return Number(cap(q, /had (\d+) members/)) * (rs(q)[0] ?? NaN) + arrears - ahead - (got - next);
      },
      'A39.cash-received-from-members': (q) => {
        const [due0 = NaN, due1 = NaN, ahead0 = NaN, ahead1 = NaN, lost = NaN] = col(q);
        return (rs(q)[0] ?? NaN) + (due0 - due1) + (ahead1 - ahead0) - lost;
      },
      'A39.receipts-that-are-income': (q) => {
        const [entrance = NaN, gifts = NaN, , , hire = NaN] = col(q);
        const share = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
        return entrance + gifts + hire - (entrance * share) / 100;
      },
      'A39.life-membership-fund-after-a-death': (q) => {
        const years = q.conventions[0]?.includes('tenth') ? 10 : q.conventions[0]?.includes('twelfth') ? 12 : 15;
        const died = q.prompt.text.includes('one member') ? 1 : q.prompt.text.includes('two members') ? 2 : 3;
        const fee = rs(q)[0] ?? NaN;
        const living = Number(cap(q, /took (\d+) life/)) - died;
        const second = Number(cap(q, /and (\d+) more/));
        return living * (fee - (3 * fee) / years) + second * (fee - fee / years);
      },
      'A39.prize-fund-with-interest-due': (q) => {
        const [fund = NaN, invested = NaN, , gift = NaN, prizes = NaN] = col(q);
        return fund + invested * ((pc(q)[0] ?? NaN) / 100) + gift - prizes;
      },
      'A39.fund-after-a-sale-of-investments': (q) => {
        const [fund = NaN, , interest = NaN, cost = NaN, sold = NaN, help = NaN] = col(q);
        return fund - cost + sold + interest - help;
      },
      'A39.surplus-on-the-annual-dinner': (q) => Number(cap(q, /sold (\d+) tickets/)) * (rs(q)[0] ?? NaN) - ((rs(q)[1] ?? NaN) + (rs(q)[2] ?? NaN)),
      'A39.profit-of-the-restaurant': (q) => {
        const [open = NaN, close = NaN, paid = NaN, c0 = NaN, c1 = NaN, sales = NaN, wages = NaN, free = NaN] = col(q);
        return sales - (open + (paid + c1 - c0) - close - free) - wages;
      },
      'A39.sports-goods-used-in-the-year': (q) => {
        const [open = NaN, close = NaN, paid = NaN, c0 = NaN, c1 = NaN, old = NaN] = col(q);
        return paid + (c1 - c0) + (open - close) - old;
      },
      'A39.stock-missing-from-the-counter': (q) => {
        const [open = NaN, bought = NaN, sales = NaN, counted = NaN] = col(q);
        return open + bought - counted - sales / (1 + (pc(q)[0] ?? NaN) / 100);
      },
      'A39.salaries-paid-from-the-expense': (q) => {
        const [o0 = NaN, o1 = NaN, a0 = NaN, a1 = NaN] = col(q);
        return (rs(q)[0] ?? NaN) + (o0 - o1) + (a1 - a0);
      },
      'A39.cash-paid-for-equipment': (q) => {
        const [open = NaN, close = NaN, dep = NaN, book = NaN, allowed = NaN] = col(q);
        return close - (open - book - dep) - allowed;
      },
      'A39.bank-balance-from-the-surplus': (q) => {
        const [open = NaN, surplus = NaN, dep = NaN, life = NaN, entrance = NaN, bought = NaN, due = NaN, owing = NaN] = col(q);
        return add([open, surplus, dep, entrance, owing]) - add([life, bought, due]);
      },
      'A39.opening-fund-with-overdraft-and-prizes': (q) => add(col(q).slice(0, 5)) - add(col(q).slice(5)),
      'A39.surplus-from-two-capital-funds': (q) => {
        const [open = NaN, close = NaN, entrance = NaN, legacy = NaN] = col(q);
        return close - (open + entrance + legacy);
      },
      'A39.closing-fund-after-the-new-hall': (q) => {
        const [open = NaN, deficit = NaN, entrance = NaN, fund = NaN, cost = NaN, life = NaN] = col(q);
        return open - deficit + entrance / 2 + (cost > fund ? fund : cost) + life;
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const w = build<McqQuestion>(templates, 'A39.from-income-back-to-cash', seed);
      const [item = ''] = w.prompt.text.split('\n');
      if (/^(Salaries outstanding|Subscriptions due) at the start/.test(item) || /(prepaid|in advance) at the end/.test(item)) expect(answerOf(w), item).toContain('Add it');
      if (/^(Salaries outstanding|Subscriptions due) at the end/.test(item) || /(prepaid|in advance) at the start/.test(item)) expect(answerOf(w), item).toContain('Deduct it');
      if (/Depreciation|transfer|Loss/.test(item)) expect(answerOf(w), item).toContain('Leave it out');
      const c = build<McqQuestion>(templates, 'A39.receipt-under-the-rules', seed);
      if (/Entrance|will of/.test(c.prompt.text)) expect(answerOf(c)).toContain('capital fund');
      if (/loan|returned when|April 2026|June 2026/.test(c.prompt.text)) expect(answerOf(c)).toContain('liability');
    }
  });

  it('a question worked by hand', () => {
    const q = build<McqQuestion>(templates, 'A39.closing-fund-after-the-new-hall', 2);
    expect(col(q)).toEqual([3_11_000, 34_000, 40_000, 1_54_000, 1_76_000, 9000]);
    expect(answerOf(q)).toBe('₹ 4,60,000'); // 3,11,000 − 34,000 + 20,000 + 1,54,000 + 9,000
  });

  it('sports goods worked by hand: what was used, and not what was paid', () => {
    const q = build<McqQuestion>(templates, 'A39.sports-goods-used-in-the-year', 1);
    const [open = NaN, close = NaN, paid = NaN, c0 = NaN, c1 = NaN, old = NaN] = col(q);
    expect([open, close, paid, c0, c1, old]).toEqual([12_000, 8500, 76_500, 9000, 5000, 2000]);
    expect(answerOf(q)).toBe('₹ 74,000'); // 12,000 + 72,500 − 8,500 − 2,000
  });
});
