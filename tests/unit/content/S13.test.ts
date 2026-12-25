import { toDecimals } from '@/engine/math/round';
import { describe } from 'vitest';
import { pack } from '@/content/S/S13.pack';
import { templates } from '@/generators/S/S13';
import { DANGER, REDESIGN, RISKS, RULES } from '@/generators/S/S13.design';
import { AUTOMATE, IDEA } from '@/generators/S/S13.idea';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;

describe('S13 business process re-engineering: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      // Hours of work out of the hours of all days.
      'S13.share-of-time-worked': (q) => {
        const hours = q.prompt.tables![0]!.rows.reduce((a, r) => a + num(r[1]!) / 60, 0);
        const days = Number(/takes (\d+) working/.exec(q.prompt.text)![1]);
        return `${toDecimals((hours / (days * 8)) * 100, 2)}%`;
      },
      // Start from the plain time and add the extra hours of the difficult cases.
      'S13.average-time-after-redesign': (q) => {
        const [p, d] = q.prompt.tables![0]!.rows;
        return `${toDecimals(num(p![2]!) + (num(d![1]!) / 100) * (num(d![2]!) - num(p![2]!)), 1)} hours`;
      },
      // Think of 100 papers of one amount: 100 checks against the excess that they find.
      'S13.amount-from-which-a-check-pays': (q) => {
        const [cost, faulty, over] = q.prompt.tables![0]!.rows.map((r) => num(r[1]!));
        return inr((100 * cost!) / (faulty! * (over! / 100)));
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { IDEA, RULES, RISKS }, scenes: { AUTOMATE, REDESIGN, DANGER } });
});
