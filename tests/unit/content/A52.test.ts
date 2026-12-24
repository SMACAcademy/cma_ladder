import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A52.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A52';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Cost of goods at an invoice price, from the printed terms. */
const cost = (q: McqQuestion, x: number) => {
  const t = [q.prompt.text, ...q.conventions].join(' ');
  const plus = /cost plus (\d+)%/.exec(t);
  return plus ? (x * 100) / (100 + Number(plus[1])) : (x * (100 - Number(/profit of (\d+)% on that price/.exec(t)?.[1]))) / 100;
};
const OPEN = 'Branch stock on 1 April 2026, at invoice price';
const CLOSE = 'Branch stock on 31 March 2027, at invoice price';
const FOUND = 'Branch stock counted on 31 March 2027, at invoice price';
const SENT = 'Goods sent to the branch, at invoice price';
const BACK = 'Goods returned by the branch, at invoice price';

describe('A52 dependent branches: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A52.reserve-on-closing-branch-stock': (q) => (rs(q)[1] as number) - cost(q, rs(q)[1] as number),
      'A52.closing-debtors-of-the-branch': (q) =>
        at(q, 'Branch debtors on 1 April 2026') + at(q, 'Credit sales') - ['Received from debtors', 'Discount allowed', 'Bad debts written off', 'Goods returned by customers to the branch', 'Goods returned by customers straight to the head office'].reduce((s, l) => s + at(q, l), 0),
      'A52.cash-sent-to-restore-the-imprest': (q) => {
        const [fixed, a, b, c, scrap] = rs(q) as [number, number, number, number, number];
        return fixed - (fixed - a - b - c + scrap);
      },
      'A52.branch-profit-with-goods-at-cost': (q) =>
        // The Branch Account itself.
        at(q, 'Cash received from the branch') + at(q, 'Goods returned by the branch') + at(q, 'Stock on 31 March 2027') + at(q, 'Debtors on 31 March 2027') + at(q, 'Petty cash on 31 March 2027')
        - at(q, 'Stock on 1 April 2026') - at(q, 'Debtors on 1 April 2026') - at(q, 'Petty cash on 1 April 2026') - at(q, 'Goods sent to the branch') - at(q, 'Rent and salaries paid by the head office') - at(q, 'Petty cash sent by the head office'),
      'A52.branch-profit-with-goods-at-invoice-price': (q) =>
        // The same account with every figure for goods at cost.
        at(q, 'Cash received from the branch') + cost(q, at(q, BACK)) + cost(q, at(q, CLOSE)) + at(q, 'Branch debtors on 31 March 2027') - cost(q, at(q, OPEN)) - at(q, 'Branch debtors on 1 April 2026') - cost(q, at(q, SENT)) - at(q, 'Cash sent to the branch for expenses, all spent'),
      'A52.closing-stock-when-credit-prices-are-higher': (q) =>
        at(q, OPEN) + at(q, SENT) - at(q, BACK) - at(q, 'Cash sales, at invoice price') - (at(q, 'Credit sales, at the prices charged') * 100) / (100 + (pc(q)[0] as number)),
      'A52.gross-profit-from-branch-adjustment': (q) => {
        // Sales at invoice price, less the cost of all goods that have left the branch.
        const normal = at(q, 'Normal loss of goods at the branch, at invoice price');
        const gone = at(q, OPEN) + at(q, SENT) - at(q, BACK) - at(q, CLOSE);
        return gone - normal - cost(q, gone);
      },
      'A52.goods-returned-straight-to-the-head-office': (q) => {
        const [sent, back, charged] = rs(q) as [number, number, number];
        return sent - back - charged / (1 + (pc(q)[1] as number) / 100);
      },
      'A52.charge-for-goods-found-short': (q) =>
        cost(q, at(q, OPEN) + at(q, SENT) + at(q, 'Goods brought back to the branch by customers, at invoice price') - at(q, BACK) - at(q, 'Sales of the branch') - at(q, FOUND)),
      'A52.loss-by-fire-after-the-claim': (q) => cost(q, rs(q)[0] as number) - (rs(q)[1] as number),
      'A52.gross-profit-in-a-branch-trading-account-at-cost': (q) =>
        at(q, 'Sales of the branch, at the prices charged') + cost(q, at(q, CLOSE)) + cost(q, at(q, 'Goods burnt at the branch, at invoice price')) + cost(q, at(q, BACK)) - cost(q, at(q, OPEN)) - cost(q, at(q, SENT)),
      'A52.net-profit-with-a-shortage-and-dearer-credit-sales': (q) => {
        // Through the loads: the gross profit of the Adjustment Account, less the cost of the shortage and the expenses.
        const p = pc(q)[1] as number;
        const charged = at(q, 'Credit sales, at the prices charged');
        const credit = (charged * 100) / (100 + p);
        const cash = at(q, 'Cash sales, at invoice price');
        const short = at(q, OPEN) + at(q, SENT) - cash - credit - at(q, FOUND);
        const sold = cash + credit;
        return sold - cost(q, sold) + charged - credit - cost(q, short) - at(q, 'Branch expenses');
      },
      'A52.balance-of-a-personal-branch-account': (q) =>
        at(q, 'Net assets at the branch on 1 April 2026') + at(q, 'Goods sent to the branch, at cost') + at(q, 'Branch expenses paid by the head office') + at(q, 'Net profit shown by the Branch Profit and Loss Account') - at(q, 'Goods returned by the branch, at cost') - at(q, 'Cash received from the branch'),
      'A52.profit-of-the-whole-business': (q) => {
        const [c, w, r] = rs(q) as [number, number, number];
        const [own, sent, sold] = [cap(q, /sold ([\d,]+) articles/), cap(q, /and sent ([\d,]+) to/), cap(q, /which sold ([\d,]+) of/)];
        return (own + sent) * (w - c) + sold * (r - w) - (sent - sold) * (w - c);
      },
      'A52.net-profit-in-the-head-office-column': (q) => {
        const load = (l: string) => at(q, l) - cost(q, at(q, l));
        return load('Sales by the head office to dealers') + load('Goods sent to the branch, at wholesale price') + load('Branch stock on 1 April 2026, at wholesale price') - load('Branch stock on 31 March 2027, at wholesale price') - at(q, 'Expenses of the head office');
      },
    },
  });
  intermediateChecks(templates, pack);

  /** The figure of the option that is explained by a slip, at every seed that offers it. */
  const slips = (id: string, slip: string, want: (q: McqQuestion) => number) => {
    let met = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, id, seed);
      const e = q.errors.find((x) => x.mistake.startsWith(slip));
      if (!e) continue;
      met += 1;
      expect(n(q.options.find((o) => o.id === e.value)?.text), q.id).toBeCloseTo(want(q), 6);
    }
    expect(met).toBeGreaterThan(10);
  };

  it('an option is the exact figure of the slip that it names', () => {
    // The Branch Account with every figure for goods at cost, and nothing for the goods that came back.
    slips('A52.branch-profit-with-goods-at-invoice-price', 'Left out the goods returned by the branch', (q) =>
      at(q, 'Cash received from the branch') + cost(q, at(q, CLOSE)) + at(q, 'Branch debtors on 31 March 2027') - cost(q, at(q, OPEN)) - at(q, 'Branch debtors on 1 April 2026') - cost(q, at(q, SENT)) - at(q, 'Cash sent to the branch for expenses, all spent'));
    slips('A52.closing-stock-when-credit-prices-are-higher', 'Added the extra price', (q) => {
      const charged = at(q, 'Credit sales, at the prices charged');
      const goods = (charged * 100) / (100 + (pc(q)[0] as number));
      return at(q, OPEN) + at(q, SENT) - at(q, BACK) - at(q, 'Cash sales, at invoice price') - goods + (charged - goods);
    });
  });
});
