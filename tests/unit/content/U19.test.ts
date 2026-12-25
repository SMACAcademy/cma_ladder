import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U19.pack';
import { templates } from '@/generators/U/U19';
import { coveredBy } from '@/generators/U/U19.nfra';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const of = (q: McqQuestion, part: string) => n(rows(q).find((r) => r[0]!.includes(part))![1]);

describe('U19 controls and the NFRA: templates', () => {
  theorySuite(templates, pack, {
    'U19.highest-penalty': (q) => 5 * of(q, 'partner') + 10 * of(q, 'firm'),
  });

  it('rule 3: a limit counts from the exact figure on', () => {
    expect(coveredBy(499, 999, 499)).toEqual([]);
    expect(coveredBy(500, 1000, 500)).toEqual(['capital', 'turnover', 'loans']);
  });

  it('the figures of the table lead to the printed answer on coverage', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const q = build<McqQuestion>(templates, 'U19.does-the-nfra-cover-it', seed);
      const reached = [of(q, 'Paid-up') >= 500 && 'paid-up capital', of(q, 'Turnover') >= 1000 && 'turnover', of(q, 'Loans') >= 500 && 'loans'].filter(Boolean) as string[];
      const listed = q.prompt.text.includes('but its debentures are');
      expect(answerOf(q)).toContain(listed ? 'listed' : (reached[0] ?? 'No, '));
      expect(reached.length).toBeLessThan(2);
    }
  });

  it('a foreign subsidiary counts with more than one fifth of income or net worth', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const q = build<McqQuestion>(templates, 'U19.foreign-subsidiary', seed);
      const income = 5 * of(q, 'Income, foreign') > of(q, 'Income, whole');
      const worth = 5 * of(q, 'Net worth, foreign') > of(q, 'Net worth, whole');
      expect(answerOf(q)).toContain(income && worth ? 'income and of net worth' : income ? 'income only' : worth ? 'net worth only' : 'No, ');
    }
  });

  it('exactly one gap is large, likely and found by nothing else', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const q = build<McqQuestion>(templates, 'U19.which-is-the-material-weakness', seed);
      const m = n(/is (₹ \d+) lakh/.exec(q.prompt.text)![1]);
      const hit = rows(q).filter((r) => n(r[1]) > m && r[2] === 'Reasonably possible' && r[3] === 'No');
      expect(hit.map((r) => r[0])).toEqual([answerOf(q)]);
    }
  });
});
