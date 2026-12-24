import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A40.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A40';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const col = (q: McqQuestion, c = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('A40 profit from statements of affairs: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A40.capital-from-a-list': (q) => add(col(q).slice(0, 4)) - add(col(q).slice(5)),
      'A40.opening-capital-from-later-facts': (q) => {
        const [stock = NaN, debtors = NaN, bank = NaN, power = NaN, suppliers = NaN] = col(q);
        const cost = rs(q)[0] ?? NaN;
        return stock + debtors + bank + cost - (cost * 2 * (pc(q)[0] ?? NaN)) / 100 - (power + suppliers);
      },
      'A40.profit-with-monthly-drawings': (q) => {
        const [open = NaN, close = NaN, month = NaN, fresh = NaN] = rs(q);
        return close - open - fresh + month * 12;
      },
      'A40.profit-from-changes-only': (q) => {
        const [stock = NaN, debtors = NaN, bank = NaN, van = NaN, creditors = NaN, loan = NaN, out = NaN, into = NaN] = col(q);
        return add([stock, bank, van, loan, out]) - add([debtors, creditors, into]);
      },
      'A40.income-that-was-not-shown': (q) => {
        const worth = (c: number) => add(col(q, c).slice(0, 4)) - add(col(q, c).slice(4));
        const [shown = NaN, living = NaN, gift = NaN] = rs(q);
        return worth(2) - worth(1) + living - gift - shown;
      },
      'A40.closing-capital-put-right': (q) => {
        const [capital = NaN, machine = NaN, bad = NaN, rent = NaN, ahead = NaN] = col(q);
        return capital + ahead - add([bad, rent, (machine * (pc(q)[0] ?? NaN)) / 100]);
      },
      'A40.profit-with-adjustments-made-once': (q) => {
        const [stock = NaN, debtors = NaN, tools = NaN, cash = NaN, creditors = NaN, wages = NaN] = col(q);
        const [open = NaN, drawn = NaN, goods = NaN] = rs(q);
        const dep = Number(/lose (\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
        return stock + debtors - debtors / 20 + tools - (tools * dep) / 100 + cash - creditors - wages - open + drawn + goods;
      },
      'A40.drawings-that-were-not-noted': (q) => {
        const [open = NaN, close = NaN, fresh = NaN, profit = NaN] = rs(q);
        return profit - (close - open - fresh);
      },
      'A40.all-kinds-of-drawings': (q) => {
        const [month = NaN, rent = NaN, premium = NaN, customer = NaN] = col(q);
        const part = q.prompt.text.includes('one-third') ? 3 : q.prompt.text.includes('one-fourth') ? 4 : 2;
        return month * 12 + rent / part + premium + customer;
      },
      'A40.private-money-put-in': (q) => {
        const [open = NaN, close = NaN, sales = NaN, drawn = NaN] = rs(q);
        return close - open - ((sales * (pc(q)[0] ?? NaN)) / 100 - drawn);
      },
      'A40.profit-left-after-interest': (q) => {
        const [open = NaN, close = NaN, fresh = NaN, month = NaN] = rs(q);
        const i = pc(q)[0] ?? NaN;
        return close - open - fresh + 12 * month - (open * i) / 100 - (fresh * i) / 200 + (12 * month * i) / 200;
      },
      'A40.commission-still-due-to-the-manager': (q) => {
        const [paid = NaN, open = NaN, close = NaN, drawn = NaN] = rs(q);
        const before = close + drawn - open;
        return before - before / (1 + (pc(q)[0] ?? NaN) / 100) - paid;
      },
      'A40.salary-and-share-of-a-partner': (q) => {
        const [open = NaN, close = NaN, dA = NaN, dB = NaN, month = NaN] = rs(q);
        const [x, y] = [Number(cap(q, /ratio (\d):\d/)), Number(cap(q, /ratio \d:(\d)/))];
        const salary = 12 * month;
        return salary + ((close - open + dA + dB - salary) / (x + y)) * y;
      },
      'A40.closing-capital-of-one-partner': (q) => {
        const [cA = NaN, cB = NaN, close = NaN, dA = NaN, dB = NaN] = rs(q);
        const i = pc(q)[0] ?? NaN;
        const rest = close + dA + dB - cA - cB - ((cA + cB) * i) / 100;
        return cA + (cA * i) / 100 + rest / 2 - dA;
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const w = build<McqQuestion>(templates, 'A40.adjust-the-closing-capital', seed);
      const [item = ''] = w.prompt.text.split('\n');
      if (/household|School fees|life insurance/.test(item)) expect(answerOf(w), item).toContain('drawings');
      if (/are in the draft as a liability/.test(item)) expect(answerOf(w), item).toBe('Make no change at all');
      if (/does not mention|insolvent|depreciation/.test(item)) expect(answerOf(w), item).toContain('Deduct');
      const c = build<McqQuestion>(templates, 'A40.statement-of-affairs-or-balance-sheet', seed);
      if (/sales|rent|gross profit/.test(c.prompt.text)) expect(answerOf(c)).toBe('Neither of them');
    }
  });

  it('a single part of the ratio is written in the singular', () => {
    for (let seed = 1; seed <= 200; seed++) expect(JSON.stringify(build(templates, 'A40.salary-and-share-of-a-partner', seed))).not.toMatch(/ 1 parts/);
  });

  it('a question worked by hand', () => {
    const q = build<McqQuestion>(templates, 'A40.closing-capital-of-one-partner', 1);
    expect(rs(q).slice(0, 5)).toEqual([3_00_000, 1_90_000, 5_33_400, 54_000, 26_000]);
    expect(answerOf(q)).toBe('₹ 3,11,000'); // 3,00,000 + 18,000 + 47,000 − 54,000
  });
});
