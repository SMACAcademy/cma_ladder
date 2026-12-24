/** Checks for the written theory units of the auditing topics (U01 onwards), beside `deskSuite`. */
import { expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import type { DeskSheet, DeskUnit } from '@/desk/types';
import { deskSuite } from './desk.suite';

export { sweep } from './C22.kit';

export function theoryDesk(units: readonly DeskUnit[], variety = 12) {
  const ids = units.map((u) => u.id);
  deskSuite(units, { theory: ids, noAccounts: ids });

  it('gives many different questions, each answered part by part', () => {
    for (const u of units) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 200; seed++) {
        const s = deskSheet(u, seed);
        seen.add(s.prompt.text);
        // Every line of an answer is a sentence, and no point is made twice.
        const lines = s.answer.flatMap((a) => a.text.split('\n').filter((l) => /^\d\. /.test(l)));
        for (const l of lines) expect(l, `${u.id} ${seed}`).toMatch(/[.?!”]$/);
        expect(new Set(lines.map((l) => l.slice(3))).size).toBe(lines.length);
      }
      expect(seen.size, u.id).toBeGreaterThanOrEqual(variety);
    }
  });

  it('fails its own check when a step of the guide or a part of the answer is missing', () => {
    for (const u of units) {
      const s = deskSheet(u, 9);
      expect(u.verify({ ...s, guide: s.guide.slice(1) })).toBe(false);
      expect(u.verify({ ...s, answer: s.answer.slice(1) })).toBe(false);
    }
  });
}

/** All the text of the answer. */
export const answerTextOf = (s: DeskSheet) => s.answer.map((a) => `${a.text}\n${(a.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' | '))).join('\n')}`).join('\n');
