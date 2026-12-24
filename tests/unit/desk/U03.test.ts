import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U03';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U03', () => {
  theoryDesk(units);

  it('the cases on working papers are decided by owner, secrecy, law or time', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      for (const [scene, words] of [[/fee has been paid/, 'property of the auditor'], [/offers the auditor money/, 'must be refused'], [/court orders/, 'have to be produced'], [/two years after/, 'seven years']] as const) {
        if (scene.test(s.prompt.text)) { expect(answerTextOf(s)).toContain(words); seen.add(words); }
      }
    });
    expect(seen.size).toBe(4);
  });

  it('existence is tested from the books, completeness from outside them', () => sweep(units[1]!, (s) => {
    const rows = s.answer[0]!.tables![0]!.rows;
    expect(rows.map((r) => r[0]).sort()).toEqual(['Completeness', 'Existence', 'Rights', 'Valuation']);
    if (/finished shoes/.test(s.prompt.text)) {
      expect(rows.find((r) => r[0] === 'Existence')![2]).toContain('from the list to the shelves');
      expect(rows.find((r) => r[0] === 'Completeness')![2]).toContain('on the shelves and look for them on the list');
    }
  }));
});
