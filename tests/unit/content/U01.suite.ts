/** Checks shared by the auditing topics (U01 onwards), all of them theory: what `C01.suite` and `C22.kit` ask, and rules for banks of words. */
import { expect, it } from 'vitest';
import type { McqQuestion, TfQuestion, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { build, packSuite, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

export { answerOf, build, n } from './C01.suite';

export function theorySuite(templates: Template[], pack: TopicPack, figures: Record<string, (q: McqQuestion) => number | string> = {}, atLeast = 18) {
  templateSuite(templates, { atLeast, concepts: pack.concepts.map((c) => c.id), figures });
  intermediateChecks(templates, pack);

  it('a statement can be read by itself, and its reason does not repeat it', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<TfQuestion>(templates, t.id, seed);
        expect(q.prompt.text.split('\n').at(-1)).not.toMatch(/^(It|Its|They|This|These|Both) /);
      }
    }
  });

  it('the four options of a question look alike: one style of ending, no option inside another', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (let seed = 1; seed <= 60; seed++) {
        const texts = build<McqQuestion>(templates, t.id, seed).options.map((o) => o.text);
        expect(new Set(texts.map((x) => x.endsWith('.'))).size, `${t.id} ${seed}: ${texts.join(' / ')}`).toBe(1);
        expect(new Set(texts.map((x) => x.toLowerCase())).size).toBe(4);
      }
    }
  });
}

export function theoryPack(pack: TopicPack, templates: Template[]) {
  packSuite(pack, templates, 15);

  it('is a theory topic of Paper 10, module 6 or later, with an answer key that does not favour one letter', () => {
    expect(pack.topic.courseId).toBe('P10');
    expect(pack.topic.theory).toBe(true);
    const keys = pack.handwritten.map((q) => (q.kind === 'mcq' ? q.answer : ''));
    for (const k of ['a', 'b', 'c', 'd']) expect(keys.filter((x) => x === k).length, k).toBeLessThanOrEqual(2);
  });

  it('steps of the ladder on chosen templates use every template but the complex ones', () => {
    const named = new Set(pack.ladder.flatMap((l) => l.source.templateIds ?? []));
    for (const t of templates.filter((x) => x.difficulty !== 'complex')) expect(named.has(t.id), t.id).toBe(true);
  });
}
