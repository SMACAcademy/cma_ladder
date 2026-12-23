/**
 * Checks shared by the tests of the costing topics (C01 to C05): the seed harness, the size of a
 * Foundation topic, variety, marking, give-away options, and the rules of a topic pack.
 */
import { expect, it } from 'vitest';
import { validatePack } from '@/content/schema';
import { placementErrors } from '@/content/schema';
import type { McqQuestion, Question, Response, TopicPack } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, runHarness, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();

export const n = (s: string | undefined) => {
  const m = /\d[\d,]*(?:\.\d+)?/.exec(s ?? '');
  return m ? Number(m[0].replace(/,/g, '')) : NaN;
};
export const answerOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
export const cellOf = (q: Question, label: string, col = 1) => q.prompt.tables?.flatMap((t) => t.rows).find((r) => r[0] === label)?.[col];
export const at = (q: Question, label: string, col = 1) => n(cellOf(q, label, col));
export const has = (q: Question, label: string) => cellOf(q, label) !== undefined;
/** Rupee amounts, percentages and the first capture of a pattern in the prompt text. */
export const rs = (q: Question) => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => n(m[1]));
export const pc = (q: Question) => [...q.prompt.text.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number(m[1]));
export const cap = (q: Question, re: RegExp) => n(re.exec(q.prompt.text)?.[1]);

export function build<Q extends Question>(templates: readonly Template[], id: string, seed: number): Q {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

function modelAnswer(q: Question): Response {
  switch (q.kind) {
    case 'mcq':
      return { kind: 'mcq', option: q.answer };
    case 'tf':
      return { kind: 'tf', value: q.answer };
    case 'numeric':
      return { kind: 'numeric', text: String(q.answer) };
    case 'entry':
      return { kind: 'entry', lines: q.answer };
    case 'format':
      return { kind: 'format', rows: q.answer.map((r) => ({ label: r.label, cells: r.cells })) };
    case 'set':
      return { kind: 'set', items: q.items.map(modelAnswer) };
    case 'long':
      return { kind: 'long', tickedSteps: q.steps.map((_, i) => i) };
  }
}

/** The same question with its answer changed. */
function tampered(q: Question): Question {
  switch (q.kind) {
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    case 'tf':
      return { ...q, answer: !q.answer };
    case 'format':
      return { ...q, answer: q.answer.map((r, i) => (i === q.answer.length - 1 ? { ...r, cells: r.cells.map((c) => (c === null ? null : c + 100)) } : r)) };
    default:
      return q;
  }
}

/** `figures` recomputes the answer of every numeric MCQ from the printed question, away from the generator. */
export function templateSuite(
  templates: Template[],
  p: { atLeast: number; concepts: readonly string[]; figures: Record<string, (q: McqQuestion) => number | string> },
) {
  const figureIds = Object.keys(p.figures);

  it('has the size and mix of a Foundation topic', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    expect(templates.length).toBeGreaterThanOrEqual(p.atLeast);
    const mcq = templates.filter((t) => t.kind === 'mcq');
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const d of ['easy', 'medium', 'complex']) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    for (const c of p.concepts) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
    expect(templates.every((t) => p.concepts.includes(t.conceptId))).toBe(true);
  });

  it('passes the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 180_000);

  it('the model answer earns full marks, and a changed answer fails verify', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 15; seed++) {
        const q = buildQuestion(t, seed).question;
        expect(mark(q, modelAnswer(q)).correct, `${t.id} ${seed}`).toBe(true);
        expect(t.verify(tampered(q)), `${t.id} ${seed}`).toBe(false);
      }
    }
  });

  it('new seeds give new questions', () => {
    for (const t of templates) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 60; seed++) {
        const q = buildQuestion(t, seed).question;
        seen.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? '') + (q.kind === 'mcq' ? q.options.map((o) => o.text).sort().join('|') : ''));
      }
      expect(seen.size, t.id).toBeGreaterThanOrEqual(8);
    }
  });

  it('the right option is not given away by its length', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq' && !figureIds.includes(x.id))) {
      let longest = 0;
      let shortest = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        const lengths = q.options.filter((o) => o.id !== q.answer).map((o) => o.text.length);
        if (answerOf(q).length > Math.max(...lengths) * 1.15) longest++;
        if (answerOf(q).length < Math.min(...lengths) / 1.15) shortest++;
      }
      expect(longest / 200, `${t.id}: right option clearly the longest`).toBeLessThanOrEqual(0.45);
      expect(shortest / 200, `${t.id}: right option clearly the shortest`).toBeLessThanOrEqual(0.45);
    }
  });

  it('every figure is right when worked again from the printed question', () => {
    for (const id of figureIds) {
      for (let seed = 1000; seed < 1300; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const want = p.figures[id]?.(q);
        if (typeof want === 'string') expect(answerOf(q), q.id).toBe(want);
        else {
          const dp = (/\d\.(\d+)/.exec(answerOf(q))?.[1] ?? '').length;
          expect(Math.abs(n(answerOf(q)) - (want as number)), `${q.id}: ${answerOf(q)} against ${want}`).toBeLessThanOrEqual(0.5 * 10 ** -dp + 1e-9);
        }
      }
    }
  });
}

/** A stand-in template so `checkQuestion` can run its shape and text rules on a hand-written question. */
const stub = (q: Question): Template => ({ id: q.templateId, topicId: q.topicId, conceptId: q.conceptId, kind: q.kind, difficulty: q.difficulty, version: 1, marks: q.marks, generate: () => null, verify: () => true });
const issuesOf = (q: Question) => checkQuestion(stub(q), q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id');

export function packSuite(pack: TopicPack, templates: Template[], minCards: number) {
  const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
  const questions = [...pack.handwritten, ...checks];

  it('validates and agrees with the placement', () => {
    const result = validatePack(pack);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(placementErrors(pack)).toEqual([]);
    expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
    expect(pack.concepts.length).toBeLessThanOrEqual(8);
    for (const c of pack.concepts) {
      expect(c.title.length, c.title).toBeLessThanOrEqual(45);
      expect(c.links.length).toBeGreaterThan(0);
      expect(c.links).not.toContain(c.id);
      expect(pack.cards.some((x) => x.conceptId === c.id), c.id).toBe(true);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(minCards);
    expect(new Set(pack.glossary.map((g) => g.term)).size).toBe(pack.glossary.length);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
    expect(pack.handwritten.length).toBeLessThanOrEqual(6);
    expect(pack.lesson.some((b) => b.type === 'example')).toBe(true);
  });

  it('every question level has templates to draw from', () => {
    const ids = new Set(templates.map((t) => t.id));
    for (const level of pack.ladder.slice(2)) {
      const { templateIds, difficulty, kinds, conceptIds } = level.source;
      for (const id of templateIds ?? []) expect(ids.has(id), id).toBe(true);
      const pool = templates.filter(
        (t) => (!templateIds || templateIds.includes(t.id)) && (!difficulty || difficulty.includes(t.difficulty)) && (!kinds || kinds.includes(t.kind)) && (!conceptIds || conceptIds.includes(t.conceptId)),
      );
      expect(pool.length, level.id).toBeGreaterThan(0);
      expect((level.source.handwrittenIds ?? []).length, level.id).toBeLessThan(level.count);
    }
    for (const q of pack.handwritten) expect(pack.ladder.some((l) => l.source.handwrittenIds?.includes(q.id)), q.id).toBe(true);
  });

  it('hand-written questions and lesson checks are sound and markable', () => {
    for (const q of questions) {
      expect(issuesOf(q), q.id).toEqual([]);
      expect(mark(q, modelAnswer(q)).correct, q.id).toBe(true);
      if ('errors' in q) expect(q.errors.filter((e) => e.key === true).length, q.id).toBe(1);
      if (q.kind === 'mcq') {
        expect(q.options.map((o) => o.id), q.id).toEqual(['a', 'b', 'c', 'd']);
        expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
      }
    }
  });

  it('pack text follows the text rules and names no source', () => {
    const out: string[] = [pack.topic.summary];
    for (const c of pack.concepts) out.push(c.title, c.oneLiner);
    for (const c of pack.cards) out.push(c.front, c.back, c.example, c.usualMistake);
    for (const g of pack.glossary) out.push(g.term, g.definition);
    for (const l of pack.ladder) out.push(l.title);
    for (const b of pack.lesson) {
      if (b.type === 'text' || b.type === 'why') out.push(b.md);
      if (b.type === 'example') out.push(b.title, b.md, ...(b.table?.rows.flat() ?? []));
      if (b.type === 'steps') out.push(b.title, ...b.steps.flatMap((s) => [s.title, s.md]));
      if (b.type === 'table') out.push(...b.table.head, ...b.table.rows.flat());
    }
    for (const s of [...out, ...questions.flatMap(visibleStrings)]) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      expect(DENYLIST.some((t) => t !== '' && s.toLowerCase().includes(t.toLowerCase())), 'a pack string contains a denylisted term').toBe(false);
      expect(s, s).not.toMatch(/study material|textbook|publisher|\bpage \d|edition/i);
    }
  });
}
