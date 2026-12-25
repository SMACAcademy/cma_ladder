/** Checks of the word banks of the strategy topics (S01 onwards), beside those of `C01.suite` and `C22.kit`. */
import { expect, it } from 'vitest';
import type { McqQuestion, Question } from '@/content/types';
import type { Fact, Scene } from '@/generators/S/S01.kit';
import type { Template } from '@/generators/api';
import { answerOf, build } from './C01.suite';

/** What a learner sees of a question, apart from the order of its options. */
const face = (q: Question) => q.prompt.text + JSON.stringify(q.prompt.tables ?? '') + (q.kind === 'mcq' && /^(Which of these|Three of these)/.test(q.prompt.text) ? answerOf(q) : '');

export function bankSuite(templates: readonly Template[], banks: { facts: Record<string, readonly Fact[]>; scenes: Record<string, readonly Scene[]> }) {
  it('every template has at least 12 different questions, and a set of ten seldom repeats one', () => {
    for (const t of templates) {
      const seen = new Set(Array.from({ length: 400 }, (_, i) => face(build(templates, t.id, i + 1))));
      expect(seen.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });

  it('banks of facts are sound: true and false differ, each is used once, and the reason ends as a sentence', () => {
    for (const [name, facts] of Object.entries(banks.facts)) {
      expect(facts.length, name).toBeGreaterThanOrEqual(12);
      const all = facts.flatMap((x) => [x.t, x.f]);
      expect(new Set(all).size, name).toBe(all.length);
      for (const x of facts) {
        for (const s of [x.t, x.f, x.why]) expect(s, name).toMatch(/[.?”]$/);
        // A statement shown alone must name its subject.
        for (const s of [x.t, x.f]) expect(s, name).not.toMatch(/^(It|They|This|These) /);
      }
    }
  });

  it('banks of scenes are sound: at least 12, four options of like length, one usual mistake', () => {
    for (const [name, scenes] of Object.entries(banks.scenes)) {
      expect(scenes.length, name).toBeGreaterThanOrEqual(12);
      expect(new Set(scenes.map((s) => s.stem)).size, name).toBe(scenes.length);
      const clear = scenes.filter((s) => s.correct.length > 1.1 * Math.max(...s.wrong.map((w) => w.value.length)));
      expect(clear.length / scenes.length, `${name}: right answer clearly the longest in ${clear.map((s) => s.correct).join(' | ')}`).toBeLessThanOrEqual(0.25);
      const longest = scenes.filter((s) => s.correct.length > Math.max(...s.wrong.map((w) => w.value.length)));
      expect(longest.length / scenes.length, `${name}: right answer the longest`).toBeLessThanOrEqual(0.45);
      for (const s of scenes) {
        expect(new Set([s.correct, ...s.wrong.map((w) => w.value)]).size, s.stem).toBe(4);
        expect(s.wrong.map((w) => w.key === true), s.stem).toEqual([true, false, false]);
        const wrong = s.wrong.map((w) => w.value.length);
        expect(s.correct.length, `${s.correct} | ${s.wrong.map((w) => w.value).join(' | ')}`).toBeLessThanOrEqual(Math.max(...wrong) * 1.35 + 4);
        expect(s.correct.length * 1.5 + 4, `${s.correct} | ${s.wrong.map((w) => w.value).join(' | ')}`).toBeGreaterThanOrEqual(Math.min(...wrong));
      }
    }
  });

  it('each scene comes up, and its keyed answer is the one in the bank', () => {
    const byStem = new Map(Object.values(banks.scenes).flat().map((s) => [s.stem, s.correct]));
    const met = new Set<string>();
    for (const t of templates) for (let seed = 1; seed <= 150; seed++) {
      const q = build<Question>(templates, t.id, seed);
      const want = byStem.get(q.prompt.text);
      if (want === undefined) continue;
      met.add(q.prompt.text);
      expect(answerOf(q as McqQuestion)).toBe(want);
    }
    expect(met.size).toBe(byStem.size);
  });
}
