/** Checks shared by the tests of the business communication topics (B01 to B05). Not a test file itself. */
import { describe, expect, it } from 'vitest';
import { placementErrors, validatePack } from '@/content/schema';
import type { Difficulty, McqQuestion, OptionId, TopicPack } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, runHarness, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();
export const LETTERS: readonly OptionId[] = ['a', 'b', 'c', 'd'];
export const LEVELS: readonly Difficulty[] = ['easy', 'medium', 'complex'];

export const build = (t: Template, seed: number) => buildQuestion(t, seed).question as McqQuestion;
export const answerOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

export function find(templates: Template[], id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

/** Everything a learner sees that makes one question differ from another. */
const signature = (q: McqQuestion) => JSON.stringify([q.prompt, q.options.map((o) => o.text).sort()]);

export function templateChecks(id: string, templates: Template[], pack: TopicPack): void {
  describe(`${id} templates`, () => {
    it('are at least 18 MCQs, 5 or more at each difficulty, 2 or more for each concept', () => {
      expect(templates.length).toBeGreaterThanOrEqual(18);
      expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
      for (const t of templates) {
        expect(t.kind, t.id).toBe('mcq');
        expect(t.topicId, t.id).toBe(id);
        expect(t.id.startsWith(`${id}.`), t.id).toBe(true);
      }
      for (const d of LEVELS) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
      for (const c of pack.concepts) expect(templates.filter((t) => t.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(2);
      for (const t of templates) expect(pack.concepts.some((c) => c.id === t.conceptId), t.id).toBe(true);
    });

    it('pass the harness over 300 seeds', () => {
      const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
      expect(result.issues.slice(0, 10)).toEqual([]);
    }, 60_000);

    it('show four options with one key slip, and mark each as it should be marked', () => {
      for (const t of templates) {
        for (let seed = 1; seed <= 80; seed++) {
          const q = build(t, seed);
          const at = `${t.id} seed ${seed}`;
          expect(q.options.map((o) => o.id), at).toEqual(LETTERS);
          expect(new Set(q.options.map((o) => o.text.toLowerCase())).size, at).toBe(4);
          expect(q.errors.filter((e) => e.key === true), at).toHaveLength(1);
          expect(q.errors.map((e) => e.value).sort(), at).toEqual(LETTERS.filter((l) => l !== q.answer));
          expect(mark(q, { kind: 'mcq', option: q.answer }).correct, at).toBe(true);
          for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, at).toBe(e.mistake);
          expect(JSON.stringify(q), at).not.toMatch(/\{[pqf]\}/);
        }
      }
    });

    it('verify refuses the question when any other option is keyed', () => {
      for (const t of templates) {
        for (let seed = 1; seed <= 25; seed++) {
          const q = build(t, seed);
          for (const o of q.options) expect(t.verify({ ...q, answer: o.id }), `${t.id} seed ${seed} ${o.id}`).toBe(o.id === q.answer);
        }
      }
    });

    it('give new questions on new seeds and spread the answer over the letters', () => {
      for (const t of templates) {
        const seen = new Set<string>();
        const tally = { a: 0, b: 0, c: 0, d: 0 };
        for (let seed = 1; seed <= 300; seed++) {
          const q = build(t, seed);
          if (seed <= 60) seen.add(signature(q));
          tally[q.answer] += 1;
        }
        expect(seen.size, t.id).toBeGreaterThanOrEqual(8);
        for (const l of LETTERS) {
          expect(tally[l] / 300, `${t.id} ${l}`).toBeGreaterThan(0.14);
          expect(tally[l] / 300, `${t.id} ${l}`).toBeLessThan(0.37);
        }
      }
    });

    it('do not give the answer away by its length', () => {
      for (const t of templates) {
        let longest = 0;
        let shortest = 0;
        for (let seed = 1; seed <= 200; seed++) {
          const q = build(t, seed);
          const own = answerOf(q).length;
          const rest = q.options.filter((o) => o.id !== q.answer).map((o) => o.text.length);
          // Only a clear difference helps a guesser: a fifth longer or shorter than every other option.
          if (own > 1.2 * Math.max(...rest)) longest += 1;
          if (own < Math.min(...rest) / 1.2) shortest += 1;
        }
        expect(longest / 200, `${t.id} longest`).toBeLessThan(0.4);
        expect(shortest / 200, `${t.id} shortest`).toBeLessThan(0.4);
      }
    });
  });
}

function packStrings(pack: TopicPack): string[] {
  const out = [pack.topic.title, pack.topic.summary];
  for (const c of pack.concepts) out.push(c.title, c.oneLiner);
  for (const c of pack.cards) out.push(c.front, c.back, c.example, c.usualMistake);
  for (const g of pack.glossary) out.push(g.term, g.definition);
  for (const l of pack.ladder) out.push(l.title);
  for (const b of pack.lesson) {
    if (b.type === 'text' || b.type === 'why') out.push(b.md);
    if (b.type === 'example') out.push(b.title, b.md);
    if (b.type === 'steps') out.push(b.title, ...b.steps.flatMap((s) => [s.title, s.md]));
    if (b.type === 'table') out.push(b.table.caption ?? 'table', ...b.table.head, ...b.table.rows.flat());
  }
  return out;
}

export function packChecks(id: string, templates: Template[], pack: TopicPack): void {
  const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question as McqQuestion] : []));
  const mcqs = [...(pack.handwritten as McqQuestion[]), ...checks];

  describe(`${id} pack`, () => {
    it('validates and sits where the course map puts it', () => {
      const result = validatePack(pack);
      expect(result.ok ? [] : result.errors).toEqual([]);
      expect(placementErrors(pack)).toEqual([]);
      expect(pack.topic.unitId).toBe('P01-M5');
    });

    it('meets the size of a theory topic', () => {
      expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
      expect(pack.concepts.length).toBeLessThanOrEqual(8);
      expect(pack.cards.length).toBeGreaterThanOrEqual(15);
      expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
      expect(new Set(pack.glossary.map((g) => g.term)).size).toBe(pack.glossary.length);
      expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
      expect(pack.handwritten.length).toBeLessThanOrEqual(6);
      expect(pack.lesson.some((b) => b.type === 'steps' || b.type === 'example')).toBe(true);
      for (const c of pack.concepts) {
        expect(pack.cards.some((x) => x.conceptId === c.id), c.id).toBe(true);
        expect(c.title.length, c.id).toBeLessThanOrEqual(45);
        expect(c.links.length, c.id).toBeGreaterThan(0);
        expect(c.links, c.id).not.toContain(c.id);
      }
    });

    it('every question level has templates that fit it, and every hand-written question a level', () => {
      const ids = new Set(templates.map((t) => t.id));
      for (const l of pack.ladder.slice(2)) {
        const { templateIds, difficulty, kinds, conceptIds, handwrittenIds } = l.source;
        expect((templateIds ?? []).filter((x) => !ids.has(x)), l.id).toEqual([]);
        const pool = templates.filter(
          (t) => (!templateIds || templateIds.includes(t.id)) && (!difficulty || difficulty.includes(t.difficulty)) && (!kinds || kinds.includes(t.kind)) && (!conceptIds || conceptIds.includes(t.conceptId)),
        );
        expect(pool.length, l.id).toBeGreaterThan(0);
        for (const h of handwrittenIds ?? []) {
          const q = pack.handwritten.find((x) => x.id === h);
          if (difficulty && q) expect(difficulty, `${h} in ${l.id}`).toContain(q.difficulty);
        }
      }
      for (const q of pack.handwritten) expect(pack.ladder.some((l) => l.source.handwrittenIds?.includes(q.id)), q.id).toBe(true);
    });

    it('hand-written questions and lesson checks are well formed and markable', () => {
      expect(checks.length).toBeGreaterThan(0);
      for (const q of mcqs) {
        const stub: Template = { id: q.templateId, topicId: id, conceptId: q.conceptId, kind: 'mcq', difficulty: q.difficulty, version: 1, marks: 1, generate: () => null, verify: () => true };
        const issues = checkQuestion(stub, q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id');
        expect(issues, q.id).toEqual([]);
        expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(4);
        expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(LETTERS.filter((l) => l !== q.answer));
        expect(q.errors.filter((e) => e.key === true), q.id).toHaveLength(1);
        expect(mark(q, { kind: 'mcq', option: q.answer }).correct, q.id).toBe(true);
      }
    });

    it('text follows the text rules and names no source', () => {
      const terms = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
      for (const s of [...packStrings(pack), ...mcqs.flatMap(visibleStrings)]) {
        for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
        expect(terms.some((t) => s.toLowerCase().includes(t)), 'a pack string contains a denylisted term').toBe(false);
        expect(s, s).not.toMatch(/study material|textbook|\bp\. \d|the book says/i);
      }
    });
  });
}
