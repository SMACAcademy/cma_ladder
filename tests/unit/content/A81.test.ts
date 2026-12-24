import { describe } from 'vitest';
import { pack } from '@/content/A/A81.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A81';
import { cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** Adds the lines whose label begins with one of the words, and takes off those written with a minus. */
const pick = (q: McqQuestion, ...words: string[]) =>
  rows(q).reduce((s, r) => {
    const w = words.find((x) => r[0]!.startsWith(x.replace('-', '')));
    return w === undefined ? s : s + (w.startsWith('-') ? -1 : 1) * n(r[1]);
  }, 0);

describe('A81 general insurance: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A81.net-premium': (q) => pick(q, 'Premium on policies', 'Premium on reinsurance accepted', '-Premium on reinsurance ceded'),
      'A81.premium-from-cash': (q) => sums(q)[0]! + sums(q)[2]! - sums(q)[1]! - sums(q)[3]!,
      'A81.reserve-by-percentage': (q) => (pick(q, 'Fire', 'Marine', 'Miscellaneous') + pick(q, 'Marine')) / 2,
      'A81.premium-earned': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[0]! / 2,
      'A81.unearned-premium-by-days': (q) => rows(q).reduce((s, r) => s + n(r[1]) - (n(r[1]) / 365) * n(r[2]), 0),
      'A81.premium-earned-with-additional-reserve': (q) => sums(q)[0]! * (0.5 - cap(q, /another (\d+)%/) / 100) + sums(q)[1]! + sums(q)[2]!,
      'A81.claims-incurred': (q) => sums(q)[0]! + sums(q)[2]! - sums(q)[1]!,
      'A81.claims-with-reinsurance': (q) => pick(q, 'Claims paid', '-Claims recovered', 'Surveyors', '-Net claims outstanding on 1 April', 'Net claims outstanding on 31 March'),
      // All that was reported in the year, whenever it is paid.
      'A81.claims-from-a-register': (q) => rows(q).reduce((s, r) => s + (r[0] === '2025-26' ? n(r[2]) : 0), 0) - sums(q)[0]!,
      'A81.net-commission': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]!,
      'A81.claims-ratio': (q) => (pick(q, 'Net claims incurred') * 100) / pick(q, 'Premium earned'),
      'A81.operating-profit': (q) => pick(q, 'Premium', 'Interest and rent', '-Claims', '-Commission', '-Operating'),
      'A81.operating-profit-from-balances': (q) => pick(q, 'Net premium', 'Reserve', '-Net claims paid', 'Claims outstanding on 1 April', '-Claims outstanding on 31 March', '-Net commission', '-Operating') - pick(q, 'Net premium') / 2,
      'A81.profit-after-tax': (q) => (pick(q, 'Operating profit', '-Operating loss', 'Income', '-Expenses') * 3) / 4,
    },
  });
  intermediateChecks(templates, pack);
});
