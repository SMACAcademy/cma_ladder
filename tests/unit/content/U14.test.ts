import { describe } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U14.pack';
import { templates } from '@/generators/U/U14';
import { n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const of = (q: McqQuestion, part: string) => n(rows(q).find((r) => r[0]!.includes(part))![1]);

describe('U14 income and expenses: templates', () => {
  theorySuite(templates, pack, {
    // A sale stays in the year only if the goods went over, or the agent sold, in March; GST never counts.
    'U14.revenue-put-right': (q) =>
      rows(q).slice(0).reduce((s, r) => s + (/draft accounts/.test(r[0]!) || /^Handed over to the customer on 30 March|^Sold by an agent on 28 March/.test(r[0]!) ? n(r[1]) : -n(r[1])), 0),
    // Month by month.
    'U14.expected-payroll': (q) => {
      let total = 0;
      for (let m = 0; m < 12; m += 1) total += m < 6 ? of(q, 'April to September') * of(q, 'Average monthly pay') : of(q, 'October to March') * of(q, 'Average monthly pay') * (1 + of(q, 'Rise in pay') / 100);
      return Math.round((of(q, 'draft accounts') - total) * 100) / 100;
    },
    'U14.expected-interest': (q) => {
      const back = rows(q)[1]!;
      const last = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].findIndex((m) => back[0]!.includes(m));
      let total = 0;
      for (let m = 0; m < 12; m += 1) total += ((of(q, 'Loan on') - (m > last ? n(back[1]) : 0)) * of(q, 'Rate')) / 1200;
      return Math.round((total - of(q, 'draft accounts')) * 100) / 100;
    },
    'U14.sales-that-seem-to-be-missing': (q) => of(q, 'Cost of the goods') / (1 - of(q, 'Usual gross profit') / 100) - of(q, 'draft accounts'),
    'U14.expense-of-the-year': (q) => of(q, 'Paid during') + of(q, 'Prepaid on 1 April') + of(q, 'Owed on 31 March') - of(q, 'Prepaid on 31 March') - of(q, 'Owed on 1 April'),
  });
});
