import { describe, expect, it } from 'vitest';
import { pack } from '@/content/M/M06.pack';
import { placementErrors, validatePack } from '@/content/schema';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/M/M06';
import type { Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

/** A stand-in template so `checkQuestion` can run its shape and text rules on a hand-written question. */
const stub = (q: Question): Template => ({
  id: q.templateId, topicId: q.topicId, conceptId: q.conceptId, kind: q.kind, difficulty: q.difficulty, version: 1, marks: q.marks,
  generate: () => null,
  verify: () => true,
});
const issuesOf = (q: Question) => checkQuestion(stub(q), q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id');

const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
const mcqs = [...pack.handwritten, ...checks] as McqQuestion[];

/** Every learner-facing string of the pack outside its questions. */
function packStrings(): string[] {
  const out: string[] = [pack.topic.title, pack.topic.summary, pack.topic.unitTitle];
  for (const c of pack.concepts) out.push(c.title, c.oneLiner);
  for (const c of pack.cards) out.push(c.front, c.back, c.example, c.usualMistake);
  for (const g of pack.glossary) out.push(g.term, g.definition);
  for (const l of pack.ladder) out.push(l.title);
  for (const b of pack.lesson) {
    if (b.type === 'text' || b.type === 'why') out.push(b.md);
    if (b.type === 'example') out.push(b.title, b.md, ...(b.table ? [...b.table.head, ...b.table.rows.flat()] : []));
    if (b.type === 'steps') out.push(b.title, ...b.steps.flatMap((s) => [s.title, s.md]));
    if (b.type === 'table') out.push(...b.table.head, ...b.table.rows.flat(), ...(b.table.caption === undefined ? [] : [b.table.caption]));
  }
  return out;
}

describe('M06 topic pack', () => {
  it('validates and agrees with the course map', () => {
    const result = validatePack(pack);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(placementErrors(pack)).toEqual([]);
    expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
    expect(pack.concepts.length).toBeLessThanOrEqual(8);
    for (const c of pack.concepts) {
      expect(c.title.length, c.id).toBeLessThanOrEqual(45);
      expect(c.links.length, c.id).toBeGreaterThan(0);
      expect(c.links, c.id).not.toContain(c.id);
      expect(pack.cards.filter((x) => x.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(2);
      expect(templates.filter((t) => t.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(2);
    }
    expect(pack.cards.length).toBeGreaterThanOrEqual(15);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
    expect(new Set(pack.glossary.map((g) => g.term)).size).toBe(pack.glossary.length);
  });

  it('has 4 to 6 hand-written questions, each reachable from a level that fits it', () => {
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
    expect(pack.handwritten.length).toBeLessThanOrEqual(6);
    for (const q of pack.handwritten) {
      const levels = pack.ladder.filter((l) => l.source.handwrittenIds?.includes(q.id));
      expect(levels.length, q.id).toBeGreaterThan(0);
      for (const l of levels) if (l.source.difficulty) expect(l.source.difficulty, `${q.id} in ${l.id}`).toContain(q.difficulty);
    }
  });

  it('every question level draws from a non-empty pool of templates', () => {
    for (const level of pack.ladder.slice(2)) {
      const { templateIds, difficulty, kinds } = level.source;
      const pool = templates.filter((t) => (!templateIds || templateIds.includes(t.id)) && (!difficulty || difficulty.includes(t.difficulty)) && (!kinds || kinds.includes(t.kind)));
      expect(pool.length, level.id).toBeGreaterThanOrEqual(5);
      expect((level.source.handwrittenIds ?? []).length, level.id).toBeLessThan(level.count);
    }
  });

  it('hand-written questions and lesson checks are sound and can be marked', () => {
    expect(checks.length).toBeGreaterThanOrEqual(1);
    for (const q of mcqs) {
      expect(issuesOf(q), q.id).toEqual([]);
      expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(4);
      expect(q.errors.filter((e) => e.key === true), q.id).toHaveLength(1);
      expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
      expect(mark(q, { kind: 'mcq', option: q.answer }), q.id).toMatchObject({ correct: true, score: 1 });
      for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, q.id).toBe(e.mistake);
    }
    const letters = pack.handwritten.map((q) => (q as McqQuestion).answer);
    for (const l of ['a', 'b', 'c', 'd']) expect(letters.filter((x) => x === l).length, l).toBeLessThanOrEqual(2);
  });

  it('text follows the text rules and names no source', () => {
    const terms = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
    for (const s of [...packStrings(), ...mcqs.flatMap(visibleStrings)]) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      // The message names no term and no text, so a failure does not print what matched.
      expect(terms.some((t) => s.toLowerCase().includes(t)), 'a pack string contains a denylisted term').toBe(false);
      expect(s, s).not.toMatch(/study material|textbook|publisher|\bpage \d|\bp\. \d|edition|the book\b/i);
    }
  });
});
