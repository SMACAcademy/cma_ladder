import { describe } from 'vitest';
import { pack } from '@/content/A/A78.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A78';
import { at, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** Adds the lines whose label begins with one of the words, and takes off those with a minus. */
const pick = (q: McqQuestion, ...words: string[]) =>
  rows(q).reduce((s, r) => {
    const w = words.find((x) => r[0]!.startsWith(x.replace('-', '')));
    return w === undefined ? s : s + (w.startsWith('-') ? -1 : 1) * n(r[1]);
  }, 0);
const DAYS: Record<string, number> = { April: 0, May: 30, June: 61, July: 91, August: 122, September: 153, October: 183 };
const ORDER = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];
const LENGTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31];
/** Rebate from the printed table with days counted on a calendar. */
const rebate = (q: McqQuestion) =>
  rows(q).reduce((s, r) => {
    const [d, m] = r[2]!.split(' ') as [string, string];
    let month = ORDER.indexOf(m) + Number(r[3]);
    let day = Number(d) + 3;
    if (day > LENGTH[month]!) {
      day -= LENGTH[month]!;
      month += 1;
    }
    return s + (n(r[1]) * n(r[4]) * (DAYS[ORDER[month]!]! + day)) / 36_500;
  }, 0);

describe('A78 accounts of a bank: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A78.rebate-on-one-bill': (q) => (sums(q)[0]! * cap(q, /at (\d+)%/) * cap(q, /still has (\d+)/)) / 36_500,
      'A78.rebate-from-due-dates': rebate,
      'A78.discount-earned': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]!,
      'A78.discount-earned-from-open-bills': (q) => sums(q)[0]! + sums(q)[1]! - rebate(q),
      'A78.interest-earned': (q) => pick(q, 'Interest on', 'Discount'),
      'A78.other-income': (q) => pick(q, 'Commission', 'Locker', 'Net profit', '-Net loss', 'Profit on exchange'),
      'A78.operating-expenses': (q) => pick(q, 'Salaries', 'Rent', 'Depreciation', 'Fees', 'Premium'),
      'A78.demand-deposits': (q) => pick(q, 'Current', 'Fixed deposits that have matured', 'Credit balances'),
      'A78.balances-with-banks': (q) => pick(q, 'Current accounts with other', 'Deposits with banks abroad', 'Money at call'),
      'A78.advances-in-schedule-9': (q) => pick(q, 'Bills', 'Cash credits', 'Term loans', '-Provisions for non-performing'),
      'A78.contingent-liabilities': (q) => pick(q, 'Claims', 'Guarantees', 'Acceptances', 'Uncalled'),
      'A78.net-profit': (q) => {
        const p = at(q, 'Interest earned') + at(q, 'Other income') - rows(q).slice(2).reduce((s, r) => s + n(r[1]), 0);
        return p - p / 4;
      },
      'A78.profit-after-corrections': (q) => {
        const [p, open, close, need, held, inv] = sums(q) as [number, number, number, number, number, number];
        return p + open + inv + held - close - need;
      },
      'A78.transfer-to-statutory-reserve': (q) => sums(q)[0]! * 0.25,
      'A78.balance-carried-to-the-balance-sheet': (q) => {
        const net = at(q, 'Net profit of the year');
        return net - net / 4 + at(q, 'Balance of profit brought forward') - (at(q, 'Paid-up share capital') / 100) * cap(q, /dividend of (\d+)%/) - at(q, 'Transfer to Capital Reserve') - at(q, 'Transfer to Revenue Reserve');
      },
      'A78.unsecured-advances': (q) => rows(q).reduce((s, r) => s + Math.max(0, n(r[1]) - n(r[2]) - n(r[3])), 0),
      'A78.acceptances-outstanding': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]! - sums(q)[3]!,
    },
  });
  intermediateChecks(templates, pack);
});
