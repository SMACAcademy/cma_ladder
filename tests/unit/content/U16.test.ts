import { describe } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U16.pack';
import { templates } from '@/generators/U/U16';
import { n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const of = (q: McqQuestion, part: string) => n(rows(q).find((r) => r[0]!.includes(part))![1]);

describe('U16 other assets, liabilities and equity: templates', () => {
  theorySuite(templates, pack, {
    // The customer's figure plus what was on its way is the right balance.
    'U16.debtor-letter': (q) => of(q, 'according to the customer') + of(q, 'Goods sent on 30 March') + of(q, 'Cheque posted'),
    'U16.allowance-put-right': (q) => rows(q).slice(0, 4).reduce((s, r) => s + (n(r[1]) * n(r[2])) / 100, 0) - of(q, 'Allowance'),
    'U16.bank-balance-put-right': (q) => of(q, 'letter of the bank') + of(q, 'paid in on') - of(q, 'sent to suppliers'),
    // Owed on 31 March: what was used, received or done before April and is not yet among the creditors.
    'U16.liabilities-left-out': (q) => rows(q).filter((r) => /March|February/.test(r[0]!) && !/included in creditors/.test(r[0]!)).reduce((s, r) => s + n(r[1]), 0),
    'U16.current-part-of-a-loan': (q) => 4 * n(rows(q)[1]![1]!.split(', ')[0]) + (n(rows(q)[0]![1]) * n(rows(q)[2]![1]) * (/February/.test(rows(q)[3]![1]!) ? 1 : 2)) / 1200,
  });
});
