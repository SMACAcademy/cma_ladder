/** Checks shared by the tests of C11, C12, C15, C16 and C17, on top of the costing suite. */
import { expect, it } from 'vitest';
import type { McqQuestion, TfQuestion, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';

export function levelSuite(templates: readonly Template[], pack: TopicPack) {
  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,.]+%?$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect.soft(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, and every question carries the 2 marks of Paper 8', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });
}
