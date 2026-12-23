/** Answers of the A28 calculations worked again from the printed question alone. */
import type { RichText } from '@/content/types';
import { figures, rowOf, type Solvers } from './A25.shared';

type Q = { prompt: RichText };

const RATIO = /^Profit ratio, (.+?) : (.+)$/;

/** The co-venturers in the order of the ratio, with the part of each. */
export function ventured(q: Q): { A: string; B: string; a: number; b: number } {
  for (const row of q.prompt.tables?.[0]?.rows ?? []) {
    const m = RATIO.exec(row[0] ?? '');
    const [a = NaN, b = NaN] = figures(row[1] ?? '');
    if (m) return { A: m[1] ?? '', B: m[2] ?? '', a: a / (a + b), b: b / (a + b) };
  }
  return { A: '', B: '', a: NaN, b: NaN };
}

/** Money and goods that came in, less costs, for the rows a question may have. */
const sum = (q: Q, labels: string[]) => labels.reduce((s, l) => s + rowOf(q, l), 0);

export const solvers: Solvers = {
  'A28.venture-profit': (q) => {
    const taken = q.prompt.tables?.[0]?.rows.find((r) => r[0]?.startsWith('Goods taken over by'))?.[0] ?? '';
    return sum(q, ['Sales', taken]) - sum(q, ['Goods bought', 'Expenses']);
  },
  'A28.share-of-profit': (q) => {
    const v = ventured(q);
    const profit = rowOf(q, 'Sales') - sum(q, ['Goods bought', 'Expenses']);
    return profit * (q.prompt.text.includes(`share of ${v.A}`) ? v.a : v.b);
  },
  'A28.joint-bank-balance': (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const put = rows.filter((r) => r[0]?.startsWith('Paid in by')).reduce((s, r) => s + (figures(r[1] ?? '')[0] ?? NaN), 0);
    return put + rowOf(q, 'Sales banked') - sum(q, ['Goods bought from the Joint Bank Account', 'Expenses paid from the Joint Bank Account']);
  },
  'A28.share-after-commission': (q) => {
    const v = ventured(q);
    const sales = rowOf(q, 'Sales');
    return (sales * (1 - rowOf(q, `Commission to ${v.A}`) / 100) - sum(q, ['Goods bought', 'Expenses'])) * v.b;
  },
  'A28.due-to-venturer': (q) => {
    const v = ventured(q);
    return sum(q, [`Paid into the Joint Bank Account by ${v.A}`, `Goods supplied by ${v.A} from own stock`]) + rowOf(q, 'Profit of the venture') * v.a - rowOf(q, `Goods taken over by ${v.A}`);
  },
  'A28.memorandum-profit': (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return rows.reduce((s, [label = '', value = '']) => s + (/^Sales/.test(label) ? 1 : -1) * (figures(value)[0] ?? NaN), 0);
  },
  // What the buyer spent, with that person's share of the profit, comes back from the seller.
  'A28.settlement': (q) => {
    const v = ventured(q);
    const own = sum(q, [`Goods bought by ${v.A}`, `Expenses paid by ${v.A}`]);
    return own + (rowOf(q, `Sales made by ${v.B}`) - own - rowOf(q, `Expenses paid by ${v.B}`)) * v.a;
  },
  'A28.settlement-in-full': (q) => {
    const v = ventured(q);
    const [own, kept, sales] = [sum(q, [`Goods bought by ${v.A}`, `Expenses paid by ${v.A}`]), rowOf(q, `Goods taken over by ${v.A}`), rowOf(q, `Sales made by ${v.B}`)];
    const profit = sales * (1 - rowOf(q, `Commission to ${v.B}`) / 100) + kept - own - rowOf(q, `Expenses paid by ${v.B}`);
    return own - kept + profit * v.a;
  },
  'A28.contract-with-shares': (q) => {
    const taken = q.prompt.tables?.[0]?.rows.find((r) => r[0]?.startsWith('Agreed value at which'))?.[0] ?? '';
    return rowOf(q, 'Contract price received in cash') + rowOf(q, taken) - sum(q, ['Materials', 'Wages and other expenses']);
  },
  'A28.goods-burnt': (q) => {
    const v = ventured(q);
    return (sum(q, ['Sales of the other goods', 'Insurance claim received']) - sum(q, ['Goods bought', 'Expenses'])) * v.b;
  },
  'A28.own-account-balance': (q) => {
    const v = ventured(q);
    return sum(q, [`Goods bought by ${v.A}`, `Expenses paid by ${v.A}`]) + rowOf(q, 'Profit shown by the Memorandum Joint Venture Account') * v.a - rowOf(q, `Sales made by ${v.A}`);
  },
  'A28.own-stock-gain': (q) => {
    const v = ventured(q);
    const agreed = rowOf(q, `Goods supplied by ${v.A}, at the agreed value`);
    return agreed - rowOf(q, `Cost of those goods to ${v.A}`) + (rowOf(q, 'Sales') - agreed - rowOf(q, 'Expenses')) * v.a;
  },
};

