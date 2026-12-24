import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A83.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A83';
import { at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const has = (q: McqQuestion, s: string) => q.prompt.text.includes(s);

describe('A83 conceptual framework and Ind AS 1: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A83.equity-is-what-is-left': (q) =>
        at(q, 'Machines and buildings') + at(q, 'Goods in the store') + at(q, 'Owed by customers') -
        (at(q, 'Loan from a bank') + at(q, 'Owed to suppliers') + at(q, 'Advances from customers for goods still to be delivered')),
      // Opening equity plus shares, less dividend, plus income gives closing equity.
      'A83.income-from-net-assets': (q) => rs(q)[2]! - rs(q)[3]! - (rs(q)[0]! - rs(q)[1]! + rs(q)[4]! - rs(q)[5]!),
      'A83.which-measure': (q) => (has(q, 'What is the historical cost') ? rs(q)[0]! + rs(q)[1]! : rs(q)[2]! + (has(q, 'What is the current cost') ? rs(q)[3]! : 0)),
      'A83.value-in-use': (q) => {
        const x = rs(q).filter((v) => v > 1);
        const second = cap(q, /and (0\.\d+) for two years/);
        return x[0]! * cap(q, /is (0\.\d+) for one year/) + x[1]! * second + x[2]! * second - x[3]! * second;
      },
      'A83.profit-after-keeping-capital': (q) => {
        const fans = cap(q, /bought ([\d,]+) fans/);
        const a = fans * rs(q)[1]!;
        if (has(q, 'physical capital')) return rs(q)[2]! - fans * rs(q)[3]!;
        return rs(q)[2]! - a - (has(q, 'constant purchasing power') ? (a / 100) * pc(q)[0]! : 0);
      },
      'A83.profit-with-dealings-of-owners': (q) => rs(q)[1]! - rs(q)[2]! + rs(q)[3]! - rs(q)[0]! * (1 + pc(q)[0]! / 100),
      'A83.owed-both-ways': (q) => (has(q, 'show the receivable') ? rs(q)[0]! - rs(q)[1]! : rs(q)[2]!),
      'A83.sale-of-a-machine': (q) => (rs(q)[0]! - rs(q)[1]! - rs(q)[2]! + rs(q)[3]!) * (has(q, 'What gain') ? 1 : -1),
      'A83.current-assets': (q) =>
        at(q, 'Materials, to be used within 15 months') + at(q, 'Owed by customers, due within 4 months') + at(q, 'Shares bought to be sold again soon') + at(q, 'Cash and current accounts with banks'),
      'A83.current-liabilities': (q) =>
        at(q, 'Suppliers of materials, due after 14 months') +
        at(q, 'Bank overdraft, repayable on demand') +
        at(q, 'Term loan') / cap(q, /in (\d) equal/) +
        (has(q, 'On 10 May 2027') ? at(q, 'Second loan, due in August 2027') : 0),
    },
  });
  intermediateChecks(templates, pack);

  it('has twelve cases or more to judge', () => {
    for (const id of ['A83.judge-the-case']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
