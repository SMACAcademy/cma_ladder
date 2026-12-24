import { describe } from 'vitest';
import { pack } from '@/content/A/A82.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A82';
import { cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sums = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
/** The amounts of the table in the order printed. */
const col = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => n(r[1]));

describe('A82 life insurance: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A82.premium-of-the-year': (q) => col(q)[0]! + col(q)[1]! + col(q)[2]! - col(q)[3]!,
      'A82.premium-with-bonus-in-reduction': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]! + sums(q)[3]!,
      'A82.claims-of-the-year': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]! + sums(q)[3]!,
      'A82.benefits-paid': (q) => col(q)[0]! + col(q)[1]! + col(q)[2]! + col(q)[3]! - col(q)[4]!,
      'A82.paid-up-value': (q) => (sums(q)[0]! / cap(q, /with (\d+) yearly/)) * cap(q, /After (\d+) premiums/),
      'A82.life-fund-at-the-end': (q) => col(q)[0]! + col(q)[1]! + col(q)[2]! - col(q)[3]! - col(q)[4]! - col(q)[5]!,
      // The bonus used in reduction of premiums is left out on purpose: it is income and benefit at once.
      'A82.corrected-life-fund': (q) => sums(q)[0]! + col(q)[0]! + col(q)[1]! - col(q)[3]! + col(q)[4]!,
      'A82.life-fund-with-two-omissions': (q) => sums(q)[0]! + sums(q)[1]! - (sums(q)[1]! * cap(q, /commission of (\d+)%/)) / 100 - sums(q)[2]!,
      'A82.net-liability': (q) => sums(q)[0]! + sums(q)[1]! - sums(q)[2]!,
      'A82.surplus-with-interim-bonus': (q) => sums(q)[0]! + sums(q)[2]! - sums(q)[1]!,
      'A82.share-of-the-shareholders': (q) => sums(q)[0]! * 0.1 + sums(q)[1]!,
      'A82.bonus-due-to-policyholders': (q) => (sums(q)[0]! - sums(q)[1]! + sums(q)[2]! - sums(q)[3]!) * 0.9 - sums(q)[2]!,
      'A82.rate-of-bonus': (q) => ((sums(q)[0]! * 0.9 - sums(q)[1]!) / sums(q)[2]!) * 1000,
      'A82.sum-paid-at-maturity': (q) => sums(q)[0]! + (sums(q)[0]! / 1000) * sums(q)[1]! * cap(q, /after (\d+) years/),
    },
  });
  intermediateChecks(templates, pack);
});
