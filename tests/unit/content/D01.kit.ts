/** Checks shared by the tests of the data topics (D01 to D09), beside those of `C01.suite` and `C22.kit`. */
import { expect, it } from 'vitest';
import type { McqQuestion, Question, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';
import { intermediateChecks } from './C22.kit';

export const rowsOf = (q: Question, t = 0) => q.prompt.tables![t]!.rows;
/** Every number printed in the question text, in order. */
export const numbers = (q: Question) => [...q.prompt.text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => n(m[0]));
export const total = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

/** `figures`: ids of the templates whose options are figures. `atLeast`: different questions wanted from 200 seeds of each word template. */
export function dataChecks(templates: readonly Template[], pack: TopicPack, figures: readonly string[]) {
  intermediateChecks(templates, pack);

  it('a right figure does not stand in one place among the sizes', () => {
    for (const id of figures) {
      const places = [0, 0, 0, 0];
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const right = n(answerOf(q));
        places[q.options.filter((o) => n(o.text) < right).length]! += 1;
      }
      expect(Math.max(...places) / 200, `${id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
    }
  });

  it('a statement can be read by itself, and no reason contradicts its verdict', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 60; seed++) {
        const q = build<Question>(templates, t.id, seed);
        if (q.kind === 'tf') expect(q.prompt.text.split('\n').at(-1), q.id).not.toMatch(/^(It|Its|They|This|These) /);
        const why = 'errors' in q ? (q.errors as { why: string }[]).map((e) => e.why) : [];
        for (const w of why) expect(w, q.id).not.toMatch(/(?<!\*)\*(?!\*)/);
      }
    }
  });
}
