import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/C/C15.pack';
import { templates } from '@/generators/C/C15';
import { answerOf, at, build, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const column = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1]));
const side = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}, ${x > 0 ? 'over' : 'under'}-absorbed`;

describe('C15 cost ledgers and control accounts: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C15.material-issued-to-jobs': (q) => {
        const [open = NaN, bought = NaN, back = NaN, indirect = NaN, close = NaN] = column(q);
        return bought - back - indirect - (close - open);
      },
      'C15.abnormal-shortage-of-stores': (q) => {
        const [open = NaN, bought = NaN, jobs = NaN, indirect = NaN, back = NaN] = column(q);
        const [counted = NaN, normal = NaN] = rs(q);
        const debit = open + bought + back;
        const credit = jobs + indirect + normal + counted;
        return debit - credit;
      },
      'C15.balance-of-overhead-account': (q) => {
        const [direct = NaN, wages = NaN, material = NaN, other = NaN] = column(q);
        return side(Math.round(direct * ((pc(q)[0] ?? NaN) / 100)) - (wages + material + other));
      },
      'C15.direct-wages-from-work-in-progress': (q) => {
        const [open = NaN, material = NaN, done = NaN, close = NaN] = column(q);
        return (done - material + (close - open)) / (1 + (pc(q)[0] ?? NaN) / 100);
      },
      'C15.cost-of-jobs-completed': (q) => {
        const [open = NaN, material = NaN, wages = NaN, , close = NaN] = column(q);
        return material + wages + (wages * (pc(q)[0] ?? NaN)) / 100 - (close - open);
      },
      'C15.cost-of-finished-goods-sold': (q) => at(q, 'Cost of jobs completed') - (at(q, 'Closing balance of finished goods') - at(q, 'Opening balance of finished goods')),
      'C15.finished-goods-with-office-overheads': (q) => {
        const [open = NaN, done = NaN, , absorbed = NaN, close = NaN] = column(q);
        return done + absorbed - (close - open);
      },
      'C15.costing-profit-of-the-month': (q) => {
        const [open = NaN, done = NaN, close = NaN, selling = NaN, gap = NaN, sales = NaN] = column(q);
        const credit = sales + close + (q.prompt.tables?.[0]?.rows[4]?.[0]?.endsWith('over-absorbed') ? gap : 0);
        const debit = open + done + selling + (q.prompt.tables?.[0]?.rows[4]?.[0]?.endsWith('under-absorbed') ? gap : 0);
        return credit - debit;
      },
      'C15.balance-of-adjustment-account': (q) => {
        const [a = NaN, b = NaN, c = NaN, over = NaN] = column(q);
        return a + b + c - over;
      },
      'C15.closing-adjustment-account': (q) => {
        const [open = NaN, bought = NaN, back = NaN, wages = NaN, overheads = NaN, , sales = NaN, profit = NaN] = column(q);
        return open + (bought - back) + wages + overheads - (sales - profit);
      },
      'C15.credits-to-adjustment-account': (q) => column(q).slice(0, 5).reduce((a, b) => a + b, 0),
    },
  });
  levelSuite(templates, pack);

  it('the lesson states both treatments of office overheads', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('CAS 25');
    expect(text).toContain('Finished Goods Control Dr. To Administrative Overhead Control');
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const where = build<McqQuestion>(templates, 'C15.which-set-of-books', seed);
      if (/Dividend|Income tax|debentures|old building/.test(where.prompt.text)) expect(answerOf(where)).toBe('Only in the financial books');
      const dr = build<McqQuestion>(templates, 'C15.account-debited-for-material', seed);
      if (/to the (supplier|dealer)/.test(dr.prompt.text)) expect(answerOf(dr), dr.prompt.text).toBe('General Ledger Adjustment');
      const cr = build<McqQuestion>(templates, 'C15.account-credited-for-wages-and-overheads', seed);
      if (/is booked|are paid/.test(cr.prompt.text)) expect(answerOf(cr), cr.prompt.text).toBe('General Ledger Adjustment');
    }
  });
});
