/** Checks shared by the tests of A25 to A28: what every set of templates and every pack of these topics must meet. */
import { describe, expect, it } from 'vitest';
import { placementErrors, validatePack } from '@/content/schema';
import type { EntryQuestion, FormatQuestion, McqQuestion, NumericQuestion, Question, Response, TopicPack } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, runHarness, visibleStrings } from '@/generators/harness';
import { answerText, shows } from '@/generators/shared/objective';
import type { Solvers } from '@/generators/A/A25.shared';
import { mark } from '@/play/marking';
import { GENERIC_PATTERNS, loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

/** The same question with its answer changed in a way that still looks well formed. */
function tampered(q: Question): Question {
  switch (q.kind) {
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    case 'numeric':
      return { ...q, answer: q.answer + 100 };
    case 'entry':
      return { ...q, answer: q.answer.map((l) => ({ ...l, amount: l.amount + 100 })) };
    case 'format':
      return { ...q, answer: q.answer.map((r, i) => (i === 0 ? { ...r, cells: r.cells.map((c) => (c === null ? null : c + 100)) } : r)) };
    default:
      return q;
  }
}

export function describeTemplates(topic: string, templates: Template[], solvers: Solvers = {}) {
  const mcqs = templates.filter((t) => t.kind === 'mcq');

  describe(`${topic} templates`, () => {
    it('have the size and mix a Foundation topic needs', () => {
      expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
      expect(templates.every((t) => t.id.startsWith(`${topic}.`) && t.topicId === topic)).toBe(true);
      for (const d of ['easy', 'medium', 'complex'] as const) expect(mcqs.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
      expect(mcqs.length / templates.length).toBeGreaterThanOrEqual(0.7);
    });

    it('pass the harness over 300 seeds', () => {
      const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
      expect(result.issues.slice(0, 10)).toEqual([]);
    }, 120_000);

    it('reject a question whose answer has been tampered with', () => {
      for (const t of templates) {
        for (let seed = 1; seed <= 15; seed++) {
          const q = buildQuestion(t, seed).question;
          expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
          expect(t.verify(tampered(q)), `${t.id} seed ${seed}`).toBe(false);
        }
      }
    });

    it('vary across seeds', () => {
      for (const t of templates) {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 40; seed++) {
          const q = buildQuestion(t, seed).question;
          seen.add(JSON.stringify([q.prompt, q.kind === 'mcq' ? q.options.map((o) => o.text).sort() : 0]));
        }
        expect(seen.size, t.id).toBeGreaterThanOrEqual(8);
      }
    });

    it('do not give the answer away by its length', () => {
      for (const t of mcqs) {
        let longest = 0;
        for (let seed = 1; seed <= 300; seed++) {
          const q = buildQuestion(t, seed).question as McqQuestion;
          const others = q.options.filter((o) => o.id !== q.answer).map((o) => o.text.length);
          if (answerText(q).length > 1.15 * Math.max(...others)) longest++;
        }
        expect(longest / 300, t.id).toBeLessThanOrEqual(0.4);
      }
    });

    it('mark the right answer right and each named mistake wrong, with its reason', () => {
      for (const t of templates) {
        for (const seed of [3, 11, 19]) {
          const q = buildQuestion(t, seed).question;
          expect(mark(q, correctResponse(q)).correct, t.id).toBe(true);
          if (q.kind !== 'mcq') continue;
          expect(q.errors, t.id).toHaveLength(3);
          expect(q.errors.filter((e) => e.key === true), t.id).toHaveLength(1);
          for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value })).toMatchObject({ correct: false, feedback: { mistake: e.mistake } });
        }
      }
    });

    it('carry no phrase that points at a source', () => {
      for (const t of templates) {
        for (let seed = 1; seed <= 15; seed++) {
          for (const s of visibleStrings(buildQuestion(t, seed).question)) {
            for (const re of GENERIC_PATTERNS) expect(re.test(s), `${t.id}: ${s}`).toBe(false);
          }
        }
      }
    });

    const solved = Object.keys(solvers);
    if (solved.length > 0) {
      it('agree with a fresh solution from the printed figures, over 300 seeds', () => {
        const ids = new Set(templates.map((t) => t.id));
        expect(solved.filter((id) => !ids.has(id))).toEqual([]);
        for (const id of solved) {
          for (const form of [id, `${id}-mcq`]) {
            const t = templates.find((x) => x.id === form);
            if (t === undefined) continue;
            for (let seed = 1; seed <= 300; seed++) {
              const q = buildQuestion(t, seed).question as McqQuestion | NumericQuestion;
              const want = solvers[id]?.(q) ?? NaN;
              expect(q.kind === 'mcq' ? shows(q, want) : Math.abs(q.answer - want) < 1e-6, `${form} seed ${seed}: ${want}`).toBe(true);
            }
          }
        }
      });
    }
  });
}

export function build<Q extends Question = McqQuestion>(templates: Template[], id: string, seed: number): Q {
  const t = templates.find((x) => x.id === id);
  if (t === undefined) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

/** The response a learner gives by entering the model answer. */
function correctResponse(q: Question): Response {
  switch (q.kind) {
    case 'mcq':
      return { kind: 'mcq', option: q.answer };
    case 'tf':
      return { kind: 'tf', value: q.answer };
    case 'numeric':
      return { kind: 'numeric', text: String(q.answer) };
    case 'entry':
      return { kind: 'entry', lines: (q as EntryQuestion).answer };
    case 'format':
      return { kind: 'format', rows: (q as FormatQuestion).answer.map((r) => ({ label: r.label, cells: r.cells })) };
    case 'set':
      return { kind: 'set', items: q.items.map(correctResponse) };
    case 'long':
      return { kind: 'long', tickedSteps: q.steps.map((_, i) => i) };
  }
}

/** Every string of the pack outside its questions. */
function packStrings(pack: TopicPack): string[] {
  const out: string[] = [];
  const walk = (x: unknown, key: string): void => {
    if (typeof x === 'string') {
      if (!['id', 'conceptId', 'kind', 'type', 'courseId', 'unitId', 'svg'].includes(key)) out.push(x);
    } else if (Array.isArray(x)) {
      if (!['links', 'templateIds', 'handwrittenIds', 'conceptIds', 'kinds', 'difficulty'].includes(key)) x.forEach((y) => walk(y, ''));
    } else if (x !== null && typeof x === 'object') {
      Object.entries(x).forEach(([k, y]) => (k === 'question' ? undefined : walk(y, k)));
    }
  };
  walk({ topic: pack.topic, concepts: pack.concepts, lesson: pack.lesson, cards: pack.cards, glossary: pack.glossary, ladder: pack.ladder.map((l) => l.title) }, '');
  return out;
}

export function describePack(pack: TopicPack, templates: Template[], need: { cards: number }) {
  const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
  const questions = [...pack.handwritten, ...checks];

  describe(`${pack.topic.id} pack`, () => {
    it('validates and sits where the course map puts it', () => {
      const result = validatePack(pack);
      expect(result.ok ? [] : result.errors).toEqual([]);
      expect(placementErrors(pack)).toEqual([]);
    });

    it('has the size a Foundation topic needs', () => {
      expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
      expect(pack.concepts.length).toBeLessThanOrEqual(8);
      expect(pack.cards.length).toBeGreaterThanOrEqual(need.cards);
      expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
      expect(new Set(pack.glossary.map((g) => g.term)).size).toBe(pack.glossary.length);
      expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
      expect(pack.handwritten.length).toBeLessThanOrEqual(6);
      expect(pack.lesson.some((b) => b.type === 'example')).toBe(true);
      for (const c of pack.concepts) {
        expect(templates.filter((t) => t.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(2);
        expect(pack.cards.some((k) => k.conceptId === c.id), c.id).toBe(true);
      }
      for (const t of templates) expect(pack.concepts.some((c) => c.id === t.conceptId), t.id).toBe(true);
    });

    it('serves every question level from templates that exist', () => {
      const ids = new Set(templates.map((t) => t.id));
      for (const level of pack.ladder.slice(2)) {
        const s = level.source;
        expect((s.templateIds ?? []).filter((id) => !ids.has(id)), level.id).toEqual([]);
        const pool = templates.filter(
          (t) =>
            (!s.templateIds || s.templateIds.includes(t.id)) &&
            (!s.difficulty || s.difficulty.includes(t.difficulty)) &&
            (!s.kinds || s.kinds.includes(t.kind)) &&
            (!s.conceptIds || s.conceptIds.includes(t.conceptId)),
        );
        expect(pool.length, level.id).toBeGreaterThanOrEqual(3);
      }
    });

    it('has questions that pass the form rules and can be answered', () => {
      for (const q of questions) {
        const stub = { ...q, version: 1, id: q.templateId, generate: () => null, verify: () => true } as unknown as Template;
        const issues = checkQuestion(stub, q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id');
        expect(issues, q.id).toEqual([]);
        expect(mark(q, correctResponse(q)).correct, q.id).toBe(true);
        if (q.kind === 'mcq') expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((o) => o !== q.answer).sort());
      }
    });

    it('has clean text with no pointer to a source', () => {
      for (const s of packStrings(pack)) {
        for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
        for (const re of GENERIC_PATTERNS) expect(re.test(s), s).toBe(false);
        for (const term of DENYLIST) expect(s.toLowerCase().includes(term.toLowerCase()), 'denylist').toBe(false);
      }
    });
  });
}
