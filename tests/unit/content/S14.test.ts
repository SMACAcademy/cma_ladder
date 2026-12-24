import { describe } from 'vitest';
import { pack } from '@/content/S/S14.pack';
import { templates } from '@/generators/S/S14';
import { CONTROL, STRATEGIC, SYSTEM } from '@/generators/S/S14.control';
import { AGENCY, CONGRUENCE, CYCLE, KEYS } from '@/generators/S/S14.goals';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;
const col = (q: { prompt: { tables?: { rows: string[][] }[] } }) => q.prompt.tables![0]!.rows.map((r) => num(r[1]!));

describe('S14 control and goal congruence: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      // Build the accepted range of each line and see who falls out of it.
      'S14.how-many-exceptions': (q) => {
        const tol = Number(/more than (\d+)%/.exec(q.prompt.text)![1]) / 100;
        const out = q.prompt.tables![0]!.rows.filter((r) => {
          const [s, a] = [num(r[1]!), num(r[2]!)];
          return a > s * (1 + tol) + 1e-9 || a < s * (1 - tol) - 1e-9;
        });
        return ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][out.length]!;
      },
      // What the sale brings in, less what the shares cost.
      'S14.gain-from-share-options': (q) => {
        const [n, , fixed, now] = col(q);
        return inr(n! * now! - n! * fixed!);
      },
      // Profit of the firm after capital cost, with and without the project.
      'S14.what-the-firm-loses': (q) => {
        const [capital, now, invest, project, cost] = col(q);
        const without = (capital! * (now! - cost!)) / 100;
        const having = (capital! * now! + invest! * project! - (capital! + invest!) * cost!) / 100;
        return inr(having - without);
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { CONTROL, STRATEGIC, CYCLE, KEYS, CONGRUENCE }, scenes: { SYSTEM, AGENCY } });
});
