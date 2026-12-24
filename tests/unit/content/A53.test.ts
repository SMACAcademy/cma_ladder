import { describe } from 'vitest';
import { pack } from '@/content/A/A53.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A53';
import { at, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Cost of goods at an invoice price, from the printed terms. */
const cost = (q: McqQuestion, x: number) => {
  const plus = /cost plus (\d+)%/.exec(q.prompt.text);
  return plus ? (x * 100) / (100 + Number(plus[1])) : (x * (100 - Number(/profit of (\d+)% on that price/.exec(q.prompt.text)?.[1]))) / 100;
};
const lines = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/[₹ ,]/g, '')));

describe('A53 independent and foreign branches: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A53.balance-of-the-branch-account': (q) => {
        const [open, sent, back, rent, , cash] = lines(q) as [number, number, number, number, number, number];
        return open + sent + rent - (back + cash);
      },
      'A53.depreciation-passed-on-to-the-branch': (q) => {
        const [m, f, extra] = rs(q) as [number, number, number];
        const [a, b] = pc(q) as [number, number];
        const months = /On 1 January/.test(q.prompt.text) ? 3 : /On 1 October/.test(q.prompt.text) ? 6 : 9;
        return (m * a + f * b) / 100 + (((extra * a) / 100) * months) / 12;
      },
      'A53.share-of-head-office-costs': (q) => {
        const [a, b, c] = lines(q) as [number, number, number];
        return ((cap(q, /spent ₹ ([\d,]+)/) - cap(q, /Of this, ₹ ([\d,]+)/)) / (a + b + c)) * b;
      },
      'A53.cash-in-transit-from-two-balances': (q) => cap(q, /debit balance of ₹ ([\d,]+)/) - cap(q, /credit balance of ₹ ([\d,]+)/) - cap(q, /Goods of ₹ ([\d,]+)/) + cap(q, /received ₹ ([\d,]+)/),
      'A53.head-office-account-after-adjustments': (q) => cap(q, /credit balance of ₹ ([\d,]+)/) + cap(q, /depreciation of ₹ ([\d,]+)/) + cap(q, /office costs of ₹ ([\d,]+)/) - cap(q, /₹ ([\d,]+) received by/),
      'A53.branch-balance-before-correction': (q) =>
        cap(q, /debit balance of ₹ ([\d,]+)/) - cap(q, /goods of ₹ ([\d,]+) sent/) - cap(q, /cheque of ₹ ([\d,]+)/) - cap(q, /rent of ₹ ([\d,]+)/) + cap(q, /were entered as ₹ ([\d,]+)/) - cap(q, /head office for ₹ ([\d,]+) were/),
      'A53.one-monthly-entry-for-a-branch': (q) => {
        // Every dealing is posted to all three branches, and the balances must cancel out.
        const [a, b, c, d, e] = rs(q) as [number, number, number, number, number];
        const [p, other, third] = [a - b + c - d, d - a - e, b - c + e];
        return p + other + third === 0 ? p : NaN;
      },
      'A53.freight-lost-on-goods-sent-to-the-wrong-branch': (q) => {
        // Credit the first branch with goods and freight, debit the second with goods and direct freight.
        const [goods, first, second, direct] = rs(q) as [number, number, number, number];
        return goods + first + second - (goods + direct);
      },
      'A53.branch-profit-from-its-net-assets': (q) => {
        const [a, b, c, d, e, f] = lines(q) as [number, number, number, number, number, number];
        return a + b + c + d - e - f - (cap(q, /debit balance of ₹ ([\d,]+)/) - cap(q, /remittance of ₹ ([\d,]+)/));
      },
      'A53.net-profit-of-an-independent-branch': (q) => {
        const gross = at(q, 'Sales', 2) + cap(q, /closing stock is ₹ ([\d,]+)/) - ['Stock on 1 April 2026', 'Purchases', 'Goods received from head office', 'Wages'].reduce((s, l) => s + at(q, l), 0);
        return gross + at(q, 'Discount received', 2) - at(q, 'Salaries') - at(q, 'Rent') - cap(q, /rent of ₹ ([\d,]+)/) - cap(q, /depreciation of ₹ ([\d,]+)/) - cap(q, /charge of ₹ ([\d,]+)/);
      },
      'A53.stock-reserve-with-goods-in-transit': (q) => {
        const goods = cap(q, /branch held stock of ₹ ([\d,]+)/) + cap(q, /goods of ₹ ([\d,]+) were/);
        return goods - cost(q, goods);
      },
      'A53.stock-in-the-combined-balance-sheet': (q) => {
        const [own, there, local, road] = lines(q) as [number, number, number, number];
        return own + local + cost(q, there) + cost(q, road);
      },
      'A53.combined-net-profit': (q) => {
        const [office, branch, open, close, road] = lines(q) as [number, number, number, number, number];
        const load = (x: number) => x - cost(q, x);
        return office + load(open) - load(close) - load(road) + branch - cap(q, /charged the branch ₹ ([\d,]+)/);
      },
      'A53.gross-profit-of-a-branch-abroad': (q) => {
        const [stock, , sales, close] = lines(q) as [number, number, number, number];
        const [sent, first, last, avg] = rs(q) as [number, number, number, number];
        return sales * avg + close * last - stock * first - sent;
      },
    },
  });
  intermediateChecks(templates, pack);
});
