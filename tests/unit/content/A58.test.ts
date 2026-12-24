import { describe } from 'vitest';
import { pack } from '@/content/A/A58.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A58';
import { at, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
/** 'bought four like machines' and 'takes back two of them'. */
const lot = (q: McqQuestion) => {
  const m = /bought (\w+) like machines.*takes back (\w+) of them/.exec(q.prompt.text);
  return [WORDS.indexOf(m?.[1] ?? ''), WORDS.indexOf(m?.[2] ?? '')] as [number, number];
};
const less = (x: number, d: number, years: number): number => (years === 0 ? x : less(x - (x * d) / 100, d, years - 1));
const markUp = (q: McqQuestion) => Number(/is cost plus (\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
const costOf = (x: number, m: number) => (x / (100 + m)) * 100;
const say = (x: number) => `${x > 0 ? 'Profit' : 'Loss'} of ₹ ${Math.abs(x).toLocaleString('en-IN')}`;

const OPEN = 'Instalments not yet due on 1 April 2026';
const CLOSE = 'Instalments not yet due on 31 March 2027';
const OPEN_DUE = 'Instalments due but unpaid on 1 April 2026';
const CLOSE_DUE = 'Instalments due but unpaid on 31 March 2027';
const SENT = 'Goods sent out on hire, at hire purchase price';
const CASH = 'Cash received from customers';

describe('A58 repossession, hire purchase trading and instalment sales: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A58.loss-when-goods-are-taken-back': (q) => {
        const [before, wear, principal, interest] = rs(q) as [number, number, number, number];
        return before - wear - principal - interest;
      },
      'A58.loss-on-default-worked-from-the-terms': (q) => {
        const [cash, down, paid] = rs(q) as [number, number, number];
        const [r, d] = pc(q) as [number, number];
        let debt = cash - down;
        debt += (debt * r) / 100;
        debt -= paid;
        debt += (debt * r) / 100;
        return less(cash, d, 2) - debt;
      },
      'A58.amount-due-when-goods-are-taken-back': (q) => {
        const [cash, down, paid] = rs(q) as [number, number, number];
        const r = pc(q)[0] as number;
        const start = cash - down;
        const second = start + (start * r) / 100 - paid;
        return second + (second * r) / 100;
      },
      'A58.seller-profit-on-the-whole-deal': (q) => {
        // Profit on the first sale, interest, and the result on resale.
        const [cost, cash, down, paid, due, repairs, sold] = rs(q) as [number, number, number, number, number, number, number];
        return cash - cost + (due - (cash - down - paid)) + (sold - due - repairs);
      },
      'A58.value-of-the-machines-taken-back': (q) => lot(q)[1] * less(rs(q)[0] as number, pc(q)[0] as number, 2),
      'A58.loss-on-the-machines-taken-back': (q) => {
        const [mine, theirs] = pc(q) as [number, number];
        const each = rs(q)[0] as number;
        return lot(q)[1] * (less(each, mine, 2) - less(each, theirs, 2));
      },
      'A58.debt-left-after-some-goods-are-taken-back': (q) => {
        const [open, agreed] = rs(q) as [number, number];
        return open + (open * (pc(q)[0] as number)) / 100 - agreed;
      },
      'A58.charge-in-the-year-of-partial-repossession': (q) => {
        const [n, back] = lot(q);
        const [each, owed, agreed] = rs(q) as [number, number, number];
        const [r, d] = pc(q) as [number, number];
        const start = n * less(each, d, 1);
        // What the machines were worth on 1 April, less what is kept and what is allowed; and the interest.
        return start - (n - back) * less(each, d, 2) - agreed + (owed * r) / 100;
      },
      'A58.stock-reserve': (q) => (rs(q)[0] as number) - costOf(rs(q)[0] as number, markUp(q)),
      'A58.instalments-that-fell-due': (q) => at(q, CASH) - at(q, OPEN_DUE) + at(q, CLOSE_DUE),
      'A58.profit-on-hire-purchase-trading': (q) => {
        const due = at(q, OPEN) + at(q, SENT) - at(q, CLOSE);
        return due - costOf(due, markUp(q)) - (rs(q)[0] as number);
      },
      'A58.stock-with-customers-from-the-terms': (q) => {
        const t = q.prompt.text;
        const [cost, down, month] = rs(q) as [number, number, number];
        const n = Number(/sells (\d+) air coolers/.exec(t)?.[1]);
        const terms = Number(/and (\d+) monthly/.exec(t)?.[1]);
        const start = new Date(`${/On (1 \w+ \d+)/.exec(t)?.[1]} UTC`);
        const gone = (2027 - start.getUTCFullYear()) * 12 + 2 - start.getUTCMonth() + 1;
        return (n * cost * (terms - gone) * month) / (down + terms * month);
      },
      'A58.goods-sent-out-on-hire': (q) => {
        const cost = at(q, 'Stock in the shop on 1 April 2026, at cost') + at(q, 'Purchases') - at(q, 'Goods returned to suppliers') - at(q, 'Stock in the shop on 31 March 2027, at cost');
        return cost + (cost * markUp(q)) / 100;
      },
      'A58.closing-stock-with-customers': (q) => {
        const cost = at(q, 'Goods sent out on hire, at cost');
        return at(q, OPEN) + cost + (cost * markUp(q)) / 100 - at(q, 'Instalments that fell due in the year') - (rs(q)[0] as number);
      },
      'A58.loss-on-goods-taken-back-in-trading': (q) => {
        const [, due, notDue, value] = rs(q) as [number, number, number, number];
        return due + notDue - value;
      },
      'A58.trading-profit-with-goods-taken-back': (q) => {
        const [back, value] = rs(q) as [number, number];
        const m = markUp(q);
        const income = at(q, CASH) - at(q, OPEN_DUE) + at(q, CLOSE_DUE);
        // At cost throughout: stock with customers at both ends, goods sent, and goods back at their value.
        const close = at(q, OPEN) + at(q, SENT) - income - back;
        return income - (costOf(at(q, OPEN), m) + costOf(at(q, SENT), m) - costOf(close, m) - value);
      },
      'A58.instalment-debtor-in-the-balance-sheet': (q) => {
        const [, down, paid, cash] = rs(q) as [number, number, number, number];
        return ((cash - down) * (100 + (pc(q)[0] as number))) / 100 - paid;
      },
      'A58.result-on-resale': (q) => {
        const [value, freight, repairs, sold] = rs(q) as [number, number, number, number];
        return say(sold - (value + freight + repairs));
      },
    },
  });
  intermediateChecks(templates, pack);
});
