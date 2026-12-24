import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A41.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A41';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const col = (q: McqQuestion, c = 1) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Cost as a share of sales, from the words of the question. */
const costShare = (q: McqQuestion) => {
  const p = pc(q)[0] ?? NaN;
  return q.prompt.text.includes(`${p}% on cost`) ? 100 / (100 + p) : 1 - p / 100;
};

describe('A41 building the final accounts: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A41.credit-sales-from-total-debtors': (q) => add(col(q).slice(1)) - (col(q)[0] ?? NaN),
      'A41.credit-sales-with-bills-receivable': (q) => {
        const [open = NaN, close = NaN, got = NaN, b0 = NaN, b1 = NaN, collected = NaN] = col(q);
        return close - open + got + collected + b1 - b0;
      },
      'A41.purchases-from-total-creditors': (q) => add(col(q).slice(1)) - (col(q)[0] ?? NaN),
      'A41.money-paid-to-creditors': (q) => {
        const [open = NaN, close = NaN, bought = NaN, b0 = NaN, b1 = NaN, met = NaN, passed = NaN] = col(q);
        return add([open, bought, b0]) - add([close, b1, met, passed]);
      },
      'A41.cash-sales-from-the-till': (q) => {
        const [open = NaN, close = NaN, banked = NaN, wages = NaN, goods = NaN, debtors = NaN, drawn = NaN] = col(q);
        return add([close, banked, wages, goods]) - add([open, debtors, drawn]);
      },
      'A41.drawings-as-the-balancing-figure': (q) => {
        const [open = NaN, close = NaN, sales = NaN, loan = NaN, ...out] = col(q);
        return open - close + sales + loan - add(out);
      },
      'A41.cash-stolen-by-the-cashier': (q) => {
        const [s0 = NaN, s1 = NaN, bought = NaN, credit = NaN, c0 = NaN, c1 = NaN, banked = NaN, spent = NaN] = col(q);
        return Math.round((s0 + bought - s1) / costShare(q)) - credit + c0 - c1 - banked - spent;
      },
      'A41.part-of-the-takings-spent-on-goods': (q) => {
        const left = { 'one-fourth': 3 / 4, 'one-fifth': 4 / 5, 'two-fifths': 3 / 5, 'one-third': 2 / 3, 'three-fourths': 1 / 4 }[/uses (\S+) of all/.exec(q.prompt.text)?.[1] ?? ''] ?? NaN;
        const [spent = NaN, banked = NaN, change = NaN] = rs(q);
        return Math.round((spent + banked + (q.prompt.text.includes('fell') ? -change : change)) / left);
      },
      'A41.gross-profit-from-sales': (q) => {
        const [gross = NaN, back = NaN] = rs(q);
        return Math.round((gross - back) * (1 - costShare(q)));
      },
      'A41.purchases-from-the-rate': (q) => {
        const [open = NaN, close = NaN, sales = NaN, carriage = NaN] = col(q);
        return Math.round(sales * costShare(q)) + close - open - carriage;
      },
      'A41.closing-stock-from-the-turnover': (q) => {
        const [sales = NaN, more = NaN] = rs(q);
        return Math.round((sales * costShare(q)) / Number(cap(q, /over (\d) times/))) + more / 2;
      },
      'A41.goods-taken-home-from-the-rate': (q) => {
        const [open = NaN, bought = NaN, back = NaN, sales = NaN, old = NaN, close = NaN] = col(q);
        return open + bought - back - close - Math.round((sales + 2 * old) * costShare(q));
      },
      'A41.depreciation-from-the-asset-account': (q) => {
        const [open = NaN, close = NaN, bought = NaN, got = NaN, loss = NaN] = col(q);
        return open + bought - add([got, loss, close]);
      },
      'A41.opening-capital-with-debtors-missing': (q) => {
        const [stock = NaN, fittings = NaN, bank = NaN, credit = NaN, got = NaN, bad = NaN, close = NaN, suppliers = NaN] = col(q);
        return add([stock, fittings, got, bad, close]) - add([credit, bank, suppliers]);
      },
      'A41.creditors-from-the-closing-balance-sheet': (q) => {
        const [capital = NaN, gross = NaN, costs = NaN, drawn = NaN, home = NaN, assets = NaN, loan = NaN] = col(q);
        return add([assets, costs, drawn, home]) - add([capital, gross, loan]);
      },
    },
  });
  levelSuite(templates, pack);

  it('matched rates name the same profit', () => {
    const value = (x: string | undefined) => {
      const m = /^(\d+)(?:([⅑⅔⅓])|⁶⁄₇)?%$/.exec(x ?? '');
      const part = { '⅑': 1 / 9, '⅔': 2 / 3, '⅓': 1 / 3 }[m?.[2] ?? ''] ?? ((x ?? '').includes('⁶⁄₇') ? 6 / 7 : 0);
      return Number(m?.[1]) + part;
    };
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'A41.match-rates-on-cost-and-on-sales', seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      for (const pair of answerOf(q).split(', ')) {
        const [i, letter] = pair.split('-');
        const onCost = value(rows[Number(i) - 1]?.[1]);
        const onSales = value(rows.find((r) => r[2] === letter)?.[3]);
        expect((onCost * 100) / (100 + onCost), `seed ${seed}`).toBeCloseTo(onSales, 8);
      }
    }
  });

  it('a question worked by hand', () => {
    const q = build<McqQuestion>(templates, 'A41.cash-stolen-by-the-cashier', 1);
    expect(col(q)).toEqual([43_000, 40_500, 4_43_000, 1_60_000, 5000, 3500, 4_04_000, 12_500]);
    // Cost 4,45,500 ÷ 75% = 5,94,000; cash sales 4,34,000; 5,000 + 4,34,000 − 4,04,000 − 12,500 − 3,500.
    expect(answerOf(q)).toBe('₹ 19,000');
  });
});
