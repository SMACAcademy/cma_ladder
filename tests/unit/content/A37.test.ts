import { describe } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A37.pack';
import { templates } from '@/generators/A/A37';
import { cap, n, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const col = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1]));
const nums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
/** The shares of the two parties, read from the words. */
const parts = (q: McqQuestion): [number, number] => {
  const m = /ratio (\d+):(\d+)/.exec(q.prompt.text);
  const [a, b] = m ? [n(m[1]), n(m[2])] : [1, 1];
  return [a / (a + b), b / (a + b)];
};
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const PART = { 'one-fourth': 4, 'one-fifth': 5, 'one-third': 3 } as const;
const divisor = (q: McqQuestion) => Object.entries(PART).find(([w]) => q.prompt.text.includes(w))?.[1] ?? NaN;

describe('A37 joint venture: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A37.share-by-contribution': (q) => {
        const [cash = NaN, goods = NaN, other = NaN, spent = NaN, profit = NaN] = nums(q);
        return profit - (profit * (other + spent)) / (cash + goods + other + spent);
      },
      // The joint bank is emptied by the two payments, so what is not due to the second party goes to the first.
      'A37.paid-from-the-joint-bank-account': (q) => {
        const [a = NaN, b = NaN, own = NaN, fees = NaN, spent = NaN, price = NaN, plant = NaN, owing = NaN] = col(q);
        const profit = price + plant - own - fees - spent - owing;
        return a + b - spent + price - (b + fees + owing + profit * parts(q)[1]);
      },
      'A37.venture-to-guarantee-an-issue-of-shares': (q) => {
        const [issue = NaN, taken = NaN, free = NaN, spent = NaN] = col(q);
        const price = cap(q, /shares at ₹ ([\d.]+) each/);
        return issue * cap(q, /commission of ([\d.]+)%/) * 0.1 + (issue - taken + free) * price - (issue - taken) * 10 - spent;
      },
      'A37.credit-from-own-sales-and-debtors': (q) => {
        const [cash = NaN, credit = NaN, bad = NaN, off = NaN] = col(q);
        return cash + credit - (bad + off);
      },
      // From the side of the party who sold: all sale money, less own costs, the bill and own profit.
      'A37.balance-after-a-bill-is-discounted': (q) => {
        const [goods = NaN, freight = NaN, bill = NaN, got = NaN, spent = NaN, sales = NaN] = nums(q);
        return sales - spent - bill - (sales - goods - freight - (bill - got) - spent) * parts(q)[1];
      },
      'A37.interest-on-money-put-in': (q) => {
        const [x = NaN, y = NaN] = rs(q);
        const m = [...q.prompt.text.matchAll(/on (?:1|\d+) (\w+) 2026/g)].map((k) => MONTH.indexOf(k[1] ?? ''));
        const [a = NaN, b = NaN, end = NaN] = m;
        return ((x * (end + 1 - a) + y * (end + 1 - b)) / 12) * (cap(q, /interest at (\d+)%/) / 100);
      },
      'A37.credited-for-interest-commission-and-profit': (q) => {
        const [gross = NaN, ia = NaN, ib = NaN, sales = NaN] = nums(q);
        const fee = (sales * cap(q, /gets (\d+)%/)) / 100;
        return gross - ia - (gross - ia - ib - fee) * parts(q)[0];
      },
      // From the side of the seller: sales and the interest owed on them, less own profit.
      'A37.settlement-with-interest-both-ways': (q) => {
        const [goods = NaN, sales = NaN] = nums(q);
        const [a = NaN, b = NaN, end = NaN] = [...q.prompt.text.matchAll(/(?:On 1|settle on \d+) (\w+)/g)].map((k) => MONTH.indexOf(k[1] ?? ''));
        const rate = n(/interest at (\d+)%/.exec(q.conventions.join(' '))?.[1]) / 1200;
        const [allowed, charged] = [goods * (end + 1 - a) * rate, sales * (end + 1 - b) * rate];
        return sales + charged - (sales + charged - goods - allowed) * parts(q)[1];
      },
      'A37.unsold-goods-at-the-year-end': (q) => {
        const [cost = NaN, carriage = NaN] = rs(q);
        const units = cap(q, /bought ([\d,]+) /);
        return ((units * cost + carriage) * cap(q, /\. (\d+) \w+ are unsold/)) / units;
      },
      // The other party keeps own costs, own profit and pays for a share of the goods.
      'A37.interim-settlement-with-unsold-goods': (q) => {
        const [goods = NaN, ea = NaN, eb = NaN, sales = NaN, stock = NaN] = nums(q);
        return sales - eb - (sales + stock - goods - ea - eb) * parts(q)[1] + stock * parts(q)[1];
      },
      'A37.bill-from-the-selling-agent': (q) => {
        const [sales = NaN, spent = NaN, first = NaN] = col(q);
        return sales - spent - first - (sales * cap(q, /for (\d+)% commission/)) / 100;
      },
      'A37.stock-when-a-consignment-becomes-a-venture': (q) => col(q).slice(0, 3).reduce((s, x) => s + x, 0) / divisor(q),
      'A37.profit-after-a-consignment-becomes-a-venture': (q) => {
        const [more = NaN, ea = NaN, eb = NaN, sales = NaN] = nums(q);
        return (sales - more - ea - eb - col(q).slice(0, 3).reduce((s, x) => s + x, 0) / divisor(q)) * parts(q)[1];
      },
    },
  });
  levelSuite(templates, pack);
});
