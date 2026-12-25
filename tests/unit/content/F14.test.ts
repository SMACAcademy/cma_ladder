import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F14.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F14';
import { answerOf, at, build, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => (q.prompt.tables?.[0]?.rows ?? []) as string[][];
/** Adds the rows whose label fits, each with its sign. */
const add = (q: Question, ...parts: (readonly [RegExp, number])[]) => rows(q).reduce((s, r) => s + parts.filter(([re]) => re.test(r[0]!)).reduce((x, [, sign]) => x + sign * n(r[1]!), 0), 0);

describe('F14 cash flow statement: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F14.cash-and-equivalents-held': (q) => add(q, [/hand|Current account|Treasury/, 1]),
      'F14.tax-paid-in-the-year': (q) => rs(q)[0]! + rs(q)[2]! - rs(q)[1]!,
      'F14.operating-cash-of-a-finance-company': (q) => (/furniture/.test(q.prompt.text) ? add(q, [/^Cash received/, 1], [/^Wages|^Tax/, -1]) : add(q, [/received/, 1], [/^Interest paid|^Wages|^Tax/, -1])),
      'F14.profit-before-tax-rebuilt': (q) => add(q, [/this year/, 1], [/last year/, -1], [/reserve|dividend|Provision/, 1]),
      'F14.operating-cash-indirect': (q) => add(q, [/^Net profit|^Depreciation|^Interest/, 1], [/^Profit on sale|^Tax/, -1], [/^Rise in (stock|debtors)|^Fall in creditors/, -1], [/^Fall in (stock|debtors)|^Rise in creditors/, 1]),
      'F14.cash-from-customers': (q) => add(q, [/sales$/, 1], [/start/, 1], [/end$|Bad debts/, -1]),
      'F14.cash-paid-to-suppliers': (q) => {
        const bought = add(q, [/^Cost/, 1], [/^Stock at the end/, 1], [/^Stock at the start/, -1]);
        return bought + at(q, 'Creditors for goods at the start') - at(q, 'Creditors for goods at the end');
      },
      'F14.price-got-for-a-machine': (q) => {
        const [cost, dep, d] = rs(q) as [number, number, number];
        return /shows a loss/.test(q.prompt.text) ? cost - dep - d : cost - dep + d;
      },
      'F14.plant-bought-for-cash': (q) => add(q, [/end of the year/, 1], [/start of the year/, -1], [/^Depreciation|^Book value/, 1], [/exchange/, -1]),
      'F14.net-investing-outflow': (q) => add(q, [/^Paid for/, 1], [/^Received|received/, -1]),
      'F14.interest-paid-with-dues': (q) => (rs(q)[0]! * pc(q)[0]!) / 100 + rs(q)[1]! - rs(q)[2]!,
      'F14.net-financing-inflow': (q) => {
        const [open, close, bonus, redeemed, interest, dividend] = rs(q) as number[] as [number, number, number, number, number, number];
        const shares = (close - open - bonus) * (1 + pc(q)[0]! / 100);
        return Math.round(shares - redeemed * 1.05 - interest - dividend);
      },
      'F14.free-cash-flow': (q) => add(q, [/^Net cash|old plant/, 1], [/^Paid for/, -1]),
      'F14.free-cash-flow-to-equity': (q) => add(q, [/^Net cash|raised/, 1], [/^Paid for|repaid|^Interest/, -1]),
      'F14.missing-group': (q) => {
        const x = add(q, [/at the end/, 1], [/at the start|^Net cash from/, -1], [/used in/, 1]);
        return `A net ${x > 0 ? 'inflow' : 'outflow'} of ₹ ${Math.abs(x).toLocaleString('en-IN')}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the finance company question asks both kinds of company', () => {
    const kinds = new Set<boolean>();
    for (let s = 1; s <= 40; s++) {
      const q = build<McqQuestion>(templates, 'F14.operating-cash-of-a-finance-company', s);
      kinds.add(/finance company/.test(q.prompt.text));
      expect(n(answerOf(q))).toBeGreaterThan(0);
      expect(cellOf(q, 'Tax paid')).toMatch(/^₹/);
    }
    expect(kinds.size).toBe(2);
  });
});
