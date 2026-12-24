import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U05.pack';
import { templates } from '@/generators/U/U05';
import { answerOf, build, theorySuite } from './U01.suite';

const cellOf = (q: McqQuestion, label: string) => (q.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === label)?.[1] ?? '';
const num = (s: string) => Number(/\d+/.exec(s)?.[0]);

/** Section 138 worked out again, without the code of the topic. */
const needs = (kind: string, capital: number, turnover: number, loans: number, deposits: number) =>
  /^listed/i.test(kind) || turnover >= 200 || loans > 100 || (/public/i.test(kind) && (capital >= 50 || deposits >= 25));

describe('U05 internal audit and internal financial controls: templates', () => {
  theorySuite(templates, pack);

  it('one company against the limits of section 138', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U05.must-it-have-an-internal-auditor', seed);
      const kind = /is (?:a|an) (listed|unlisted public|private) company/.exec(q.prompt.text)?.[1] ?? '';
      const f = ['Paid-up share capital', 'Turnover', 'Highest bank borrowings', 'Highest deposits'].map((l) => num(cellOf(q, l))) as [number, number, number, number];
      expect(answerOf(q).startsWith('Yes'), `${kind} ${f.join(' ')}`).toBe(needs(kind, ...f));
      expect(f[2]).not.toBe(100);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(6);
  });

  it('four companies against the limits of section 138', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U05.which-of-four-companies', seed);
      const rows = q.prompt.tables![0]!.rows;
      const must = rows.filter((r) => needs(r[1]!, Number(r[2]), Number(r[3]), Number(r[4]), Number(r[5]))).map((r) => r[0]);
      expect(answerOf(q).match(/\b[PQRS]\b/g) ?? []).toEqual(must);
    }
  });

  it('the exemption from the report on controls', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U05.must-the-auditor-report-on-ifc', seed);
      const [turnover, loans] = [num(cellOf(q, 'Turnover in the latest audited accounts')), num(cellOf(q, 'Highest borrowings in the year'))];
      const exempt = !/unlisted public/.test(q.prompt.text) && cellOf(q, 'Accounts and annual return filed in time') === 'Yes' && turnover < 50 && loans < 25;
      expect(answerOf(q).startsWith('No')).toBe(exempt);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(5);
  });

  it('a policy control is not told as a search for wrong claims, nor a records control as a search for errors', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U05.which-aim-of-ifc', seed);
      if (/policies|records/i.test(answerOf(q))) expect(q.prompt.text).not.toMatch(/claims is checked|is compared with/);
    }
  });
});
