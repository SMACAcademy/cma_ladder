import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C29.pack';
import { templates } from '@/generators/C/C29';
import { answerOf, build, templateSuite } from './C01.suite';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { intermediateChecks } from './C22.kit';

describe('C29 management accounting and the management accountant: templates', () => {
  templateSuite(templates, { atLeast: 19, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], figures: {} });
  intermediateChecks(templates, pack);

  it('no stage is asked for by what it shares with another: a view turned inwards belongs to the first two', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C29.which-stage', seed);
      if (/own production/.test(q.prompt.text)) { expect(q.prompt.text).toMatch(/plan/); expect(answerOf(q)).toMatch(/^Second/); }
    }
  });

  it('the lesson says what every technique does that a question asks about', () => {
    const taught = pack.lesson.flatMap((b) => (b.type === 'table' ? b.table.rows.map((r) => r[0]) : []));
    for (let seed = 1; seed <= 200; seed++) {
      const rows = build<McqQuestion>(templates, 'C29.match-technique-and-idea', seed).prompt.tables?.[0]?.rows ?? [];
      for (const r of rows) expect(taught).toContain(r[1]);
    }
  });

  it('a statement to be judged true or false can be read by itself', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const text = build<TfQuestion>(templates, 'C29.tf-management-accounting', seed).prompt.text;
      expect(text.split('\n').at(-1)).not.toMatch(/^(It|Its|They|The centres) /);
    }
  });
});
