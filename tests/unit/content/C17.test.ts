import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/C/C17.pack';
import { templates } from '@/generators/C/C17';
import { answerOf, build, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const column = (q: McqQuestion) => rows(q).map((r) => n(r[1]));
/** Sum of the lines whose words match `up`, less those that match `down`. */
const net = (q: McqQuestion, up: RegExp, down: RegExp) => rows(q).reduce((s, r) => s + n(r[1]) * (up.test(r[0] ?? '') ? 1 : down.test(r[0] ?? '') ? -1 : 0), 0);

describe('C17 integrated accounts: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'C17.closing-balance-of-creditors': (q) => net(q, /^Opening|on credit/, /returned|^Paid/),
      'C17.total-sales-from-debtors': (q) => net(q, /^Closing|^Received|^Bad|cash/, /^Opening/),
      'C17.material-taken-into-the-store': (q) => net(q, /^Closing|^Paid|^Discount|returned|cheque/, /^Opening/),
      'C17.closing-balance-of-bank': (q) => net(q, /^Opening|^Received/, /^Paid|^Wages|expenses paid|by cheque/),
      'C17.wages-charged-to-the-month': (q) => {
        const [paid = NaN, before = NaN, after = NaN] = column(q);
        return paid + (after - before);
      },
      'C17.machine-built-by-the-firm': (q) => {
        const [steel = NaN, total = NaN] = rs(q);
        const [share = NaN, pct = NaN] = pc(q);
        const labour = (total * share) / 100;
        return steel + labour * (1 + pct / 100);
      },
      'C17.factory-overheads-of-the-month': (q) => (rs(q)[0] ?? NaN) + net(q, /later months/, /rent paid|Power|Depreciation|Indirect|Oil/),
      'C17.profit-of-the-firm': (q) => net(q, /^Sales|^Rent/, /^Cost|^Selling|under-absorbed|^Interest/),
      'C17.capital-that-completes-the-trial-balance': (q) => net(q, /^Machinery|Control|^Debtors|^Bank|^Prepaid/, /^Provision|^Creditors|^Outstanding|^Profit/),
      'C17.total-of-the-assets': (q) => net(q, /^Machinery|Control|^Debtors|^Bank|^Prepaid/, /^Provision/),
      'C17.balance-if-the-books-were-separate': (q) => net(q, /Control/, /over-absorbed/),
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the entry banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const dr = build<McqQuestion>(templates, 'C17.account-debited', seed);
      if (/into the store|to the store/.test(dr.prompt.text)) expect(answerOf(dr), dr.prompt.text).toBe('Stores Ledger Control');
      const cr = build<McqQuestion>(templates, 'C17.account-credited', seed);
      if (/credit for|days’ credit|not yet paid/.test(cr.prompt.text)) expect(answerOf(cr), cr.prompt.text).toBe('Creditors');
      if (/is issued/.test(cr.prompt.text)) expect(answerOf(cr), cr.prompt.text).toBe('Stores Ledger Control');
    }
  });
});
