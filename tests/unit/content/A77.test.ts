import { describe } from 'vitest';
import { pack } from '@/content/A/A77.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A77';
import { at, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const up = (q: McqQuestion, label: string) => at(q, label, 2) - at(q, label, 1);
const first = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const added = (q: McqQuestion, plus: RegExp, less: RegExp) => first(q).reduce((s, r) => s + (less.test(r[0] ?? '') ? -n(r[1]) : plus.test(r[0] ?? '') ? n(r[1]) : 0), 0);

describe('A77 cash flow statement of a company: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A77.profit-after-tax-from-two-reserves': (q) => up(q, 'General Reserve') + up(q, 'Surplus') + rs(q).reduce((a, b) => a + b, 0),
      'A77.dividend-paid-in-cash': (q) => (rs(q)[0] ?? 0) + (rs(q)[1] ?? 0) - up(q, 'Unpaid dividend, under other current liabilities'),
      'A77.net-adjustment-to-profit': (q) => added(q, /Depreciation|Interest on|Premium paid|scrapped/, /Profit on|Interest earned/),
      'A77.receivables-with-a-provision': (q) => (rs(q)[0] ?? 0) - (up(q, 'Trade receivables, gross') - up(q, 'Provision for doubtful debts')),
      'A77.cash-from-working-capital': (q) => up(q, 'Trade payables') - ['Inventories', 'Trade receivables', 'Prepaid expenses'].reduce((s, l) => s + up(q, l), 0),
      'A77.operating-cash-after-tax': (q) => (rs(q)[0] ?? 0) - up(q, 'Inventories') - (rs(q)[1] ?? 0) + up(q, 'Short-term provision for tax, less advance tax'),
      'A77.depreciation-of-the-year': (q) => up(q, 'Accumulated depreciation') + (rs(q)[1] ?? 0),
      'A77.plant-bought-with-one-scrapped': (q) => up(q, 'Plant, at cost') + (rs(q)[0] ?? 0) + (rs(q)[2] ?? 0) - up(q, 'Payable to suppliers of plant'),
      'A77.investments-sold-gain-to-capital-reserve': (q) => (rs(q)[0] ?? 0) - up(q, 'Long-term investments, at cost') + up(q, 'Capital Reserve'),
      'A77.investing-when-a-business-is-bought': (q) => {
        const [plant, , , loss, dep] = rs(q) as [number, number, number, number, number];
        // Book value is added back and then taken off again with the price, so only the loss remains.
        return up(q, 'Plant, net of depreciation') + dep - plant + loss;
      },
      'A77.cash-from-an-issue-of-shares': (q) => {
        const [bonus, converted, costs] = rs(q) as [number, number, number];
        return up(q, 'Equity share capital') - bonus - converted + (up(q, 'Securities Premium') + bonus + costs);
      },
      'A77.debentures-redeemed-and-issued': (q) => ((rs(q)[0] ?? 0) - up(q, 'Debentures')) * (1 + cap(q, /premium of (\d+)%/) / 100),
      'A77.net-cash-used-in-financing': (q) => added(q, /redeemed|Premium paid|repaid|Interest paid/, /fresh issue/),
      'A77.cash-paid-to-employees': (q) => (rs(q)[0] ?? 0) - up(q, 'Salaries unpaid') + up(q, 'Advances to employees against salaries'),
      'A77.other-expenses-paid': (q) => (rs(q)[0] ?? 0) - (rs(q)[1] ?? 0) - (rs(q)[2] ?? 0) + up(q, 'Prepaid expenses') - up(q, 'Unpaid expenses'),
      'A77.cash-at-the-end-of-the-year': (q) => {
        const [open, operating, investing, financing, exchange] = rs(q) as [number, number, number, number, number];
        const t = q.prompt.text;
        return open + operating - investing + (/financing activities brought/.test(t) ? financing : -financing) + (/raised/.test(t) ? exchange : -exchange);
      },
    },
  });
  intermediateChecks(templates, pack);
});
