/** Answers of the A27 calculations worked again from the printed question alone, by unit costs and not by accounts. */
import type { RichText } from '@/content/types';
import { figures, rowOf, type Solvers } from './A25.shared';

type Q = { prompt: RichText };

/** The text of a row, and the figures in it. */
const cell = (q: Q, label: string) => q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1] ?? '';
const all = (q: Q, label: string) => figures(cell(q, label));

const sent = (q: Q) => rowOf(q, 'Goods sent');
const unitCost = (q: Q) => rowOf(q, 'Cost of each unit');
const freight = (q: Q) => rowOf(q, 'Consignor’s freight and insurance');
const inward = (q: Q) => rowOf(q, 'Consignee’s unloading and carriage inward');
const selling = (q: Q) => rowOf(q, 'Consignee’s selling expenses');
const sales = (q: Q) => rowOf(q, 'Total sales');
const rate = (q: Q, label: string) => rowOf(q, label) / 100;
const unsold = (q: Q) => rowOf(q, 'Unsold at the year end');

/** The share of a sum at invoice price that is loading. */
const loadingShare = (q: Q) => {
  const [pct = NaN] = all(q, 'Loading');
  return /on cost/.test(cell(q, 'Loading')) ? pct / (100 + pct) : pct / 100;
};

export const solvers: Solvers = {
  'A27.invoice-price': (q) => rowOf(q, 'Cost of the goods sent') / (1 - loadingShare(q)),
  'A27.two-commissions': (q) => sales(q) * (rate(q, 'Ordinary commission') + rate(q, 'Del credere commission')),
  'A27.amount-due': (q) => sales(q) * (1 - rate(q, 'Commission')) - rowOf(q, 'Expenses paid by the consignee') - rowOf(q, 'Advance already sent'),
  'A27.stock-simple': (q) => (unsold(q) / sent(q)) * (sent(q) * unitCost(q) + freight(q)),
  'A27.stock-with-expenses': (q) => (unsold(q) / sent(q)) * (sent(q) * unitCost(q) + freight(q) + inward(q)),
  'A27.loading-in-stock': (q) => rowOf(q, 'Invoice price of the unsold goods') * loadingShare(q),
  'A27.transit-loss': (q) => rowOf(q, 'Lost on the way') * (unitCost(q) + freight(q) / sent(q)),
  'A27.overriding-commission': (q) => sales(q) * rate(q, 'Ordinary commission') + (sales(q) - rowOf(q, 'Invoice price of the goods sold')) * rate(q, 'Overriding commission'),
  'A27.profit-all-sold': (q) => sales(q) * (1 - rate(q, 'Commission')) - rowOf(q, 'Cost of the goods sent') - freight(q) - rowOf(q, 'Expenses paid by the consignee'),
  'A27.godown-fire': (q) => rowOf(q, 'Burnt in the godown') * (unitCost(q) + (freight(q) + inward(q)) / sent(q)) - rowOf(q, 'Insurance claim admitted'),
  'A27.profit-with-stock': (q) => {
    const [units = NaN, price = NaN] = all(q, 'Sold');
    return units * (price * (1 - rate(q, 'Commission')) - unitCost(q) - (freight(q) + inward(q)) / sent(q)) - selling(q);
  },
  'A27.stock-after-normal-loss': (q) => {
    const good = sent(q) - rowOf(q, 'Lost by drying or leakage');
    return ((sent(q) * unitCost(q) + freight(q)) * (good - rowOf(q, 'Sold'))) / good;
  },
  'A27.stock-after-transit-loss': (q) => {
    const received = sent(q) - rowOf(q, 'Lost on the way');
    return (received - rowOf(q, 'Sold')) * (unitCost(q) + freight(q) / sent(q) + inward(q) / received);
  },
  'A27.three-commissions': (q) =>
    sales(q) * (rate(q, 'Ordinary commission') + rate(q, 'Del credere commission')) + (sales(q) - rowOf(q, 'Invoice price of the goods sold')) * rate(q, 'Overriding commission'),
  'A27.stock-from-invoice-price': (q) => (unsold(q) / sent(q)) * (rowOf(q, 'Invoice price of the goods sent') * (1 - loadingShare(q)) + freight(q)),
  'A27.del-credere-loss': (q) => sales(q) * (rate(q, 'Ordinary commission') + rate(q, 'Del credere commission')) - rowOf(q, 'Lost through a customer’s insolvency'),
};
