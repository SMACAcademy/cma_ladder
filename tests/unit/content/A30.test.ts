import { describe } from 'vitest';
import { pack } from '@/content/A/A30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A30';
import { n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const money = (s: string | undefined) => (s === undefined || s === '—' ? 0 : n(s.replace(/[₹\s]/g, '')));
const col = (q: McqQuestion, k = 1) => rows(q).map((r) => money(r[k]));

/** Normal side of the accounts named in the draft trial balances: +1 for a debit. */
const SIDE: Record<string, 1 | -1> = {
  'Cost of Goods Sold': 1, 'Closing Stock': 1, Debtors: 1, Machinery: 1, 'Office Expenses': 1, Drawings: 1, 'Carriage Outwards': 1, 'Returns Inward': 1, 'Prepaid Rent': 1, 'Stock, 1 April 2025': 1,
  'Rent Payable': -1, Creditors: -1, Sales: -1, Capital: -1, 'Returns Outward': -1, 'Interest Received': -1, 'Wages Payable': -1, 'Provision for Doubtful Debts': -1, 'Capital and other credits': -1,
};
/** The group of a new account, by the words of its name. */
const HOME: [RegExp, string][] = [[/Commission of/, '62'], [/Interest on/, '63'], [/Rent from|Discount Received/, '42'], [/Loan from/, '25'], [/Computers/, '15'], [/Freight on Goods Bought/, '51'], [/Advance to/, '12'], [/Payable/, '21']];

describe('A30 cycle, codes, journal, ledger and trial balance: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A30.net-current-assets-by-code': (q) => {
        const [cash, debtors, contra, stock, , creditors, tax] = col(q) as [number, number, number, number, number, number, number];
        return cash + debtors + stock - (contra + creditors + tax);
      },
      // Profit by the wrong codes against profit by the right ones: credits less debits from 4000 upwards.
      'A30.profit-after-wrong-codes': (q) => {
        const profit = (k: 3 | 4) => rows(q).reduce((s, r) => s + (Number(r[k]) >= 4000 ? (r[1] === 'Cr.' ? 1 : -1) * money(r[2]) : 0), 0);
        return (rs(q)[0] as number) - profit(3) + profit(4);
      },
      'A30.code-for-a-new-account': (q) => {
        const name = /\*\*(.+?)\*\*/.exec(q.prompt.text)?.[1] ?? '';
        const home = HOME.find(([re]) => re.test(name))?.[1];
        const last = /(\d+)$/.exec(rows(q).find((r) => r[0] === home)?.[2] ?? '')?.[1];
        return `Code ${Number(last) + 10}`;
      },
      'A30.capital-in-the-opening-entry': (q) => {
        const [plant, worn, stock, debtors, doubt, prepaid, creditors, overdraft, wages] = col(q) as number[] as [number, number, number, number, number, number, number, number, number];
        return plant - worn + stock + (debtors - doubt) + prepaid - (creditors + overdraft + wages);
      },
      'A30.closing-entry-for-an-expense': (q) => {
        const [a, paid, b] = rs(q) as [number, number, number];
        const [start, end] = [...q.prompt.text.matchAll(/(outstanding|paid in advance)/g)].map((m) => m[1]);
        // Cost = payments + rise of the debt, or fall of the prepayment.
        return paid - (start === 'outstanding' ? a : -a) + (end === 'outstanding' ? b : -b);
      },
      'A30.supplier-account-from-the-books': (q) => {
        const [bought, ...debits] = col(q) as [number, ...number[]];
        return (rs(q)[0] as number) + bought - debits.reduce((a, b) => a + b, 0);
      },
      'A30.customers-with-credit-balances': (q) => rows(q).reduce((s, r) => s + ((r[2] === 'Dr.') === /\*\*debit/.test(q.prompt.text) ? money(r[1]) : 0), 0),
      'A30.adjusted-purchases': (q) => {
        const [open, bought, back, own, close] = col(q) as [number, number, number, number, number];
        return bought - (back + own) - (close - open);
      },
      'A30.purchases-behind-the-cost-of-goods-sold': (q) => {
        const [cost, close, lost, open] = rs(q) as [number, number, number, number];
        return close - open + cost + lost;
      },
      'A30.total-of-the-adjusted-trial-balance': (q) => (rs(q)[0] as number) + rows(q).filter((r) => /credited to (Wages Payable|Accumulated|Bills)|Interest Receivable|Doubtful Debts Expense/.test(r[0] ?? '')).reduce((s, r) => s + money(r[1]), 0),
      // The credit side: it has to give the same total.
      'A30.redraft-a-trial-balance-that-agrees': (q) => rows(q).filter((r) => SIDE[r[0] ?? ''] === -1).reduce((s, r) => s + money(r[1]) + money(r[2]), 0),
      'A30.lines-in-the-wrong-column': (q) => {
        const wrong = rows(q).filter((r) => (r[1] === '—' ? -1 : 1) !== SIDE[r[0] ?? '']).map((r) => r[0] ?? '').sort();
        return `${wrong[0]}, ${wrong[1]} and ${wrong[2]}`;
      },
    },
  });
  intermediateChecks(templates, pack);
});
