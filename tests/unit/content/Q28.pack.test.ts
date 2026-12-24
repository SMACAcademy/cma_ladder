import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { blueprintOf } from '@/content/blueprint';
import { pack } from '@/content/Q/Q28.pack';
import { validatePack } from '@/content/schema';
import { SYLLABUS } from '@/content/syllabus';
import type { Difficulty, McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/Q/Q28';
import type { Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const CONCEPT_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];

const LADDER: [string, string, number, number][] = [
  ['Q28.L01', 'lesson', 0, 1],
  ['Q28.L02', 'cards', 0, 1],
  ['Q28.L03', 'recognition', 10, 0.8],
  ['Q28.L04', 'practice', 10, 0.7],
  ['Q28.L05', 'guided', 8, 0.7],
  ['Q28.L06', 'medium', 10, 0.7],
  ['Q28.L07', 'medium', 10, 0.7],
  ['Q28.L08', 'complex', 8, 0.7],
  ['Q28.L09', 'mixed', 12, 0.7],
  ['Q28.L10', 'challenge', 20, 0.6],
];

/** A stand-in template so `checkQuestion` can run its shape and text rules on a hand-written question. */
function stubTemplate(q: Question): Template {
  return {
    id: q.templateId,
    topicId: q.topicId,
    conceptId: q.conceptId,
    kind: q.kind,
    difficulty: q.difficulty,
    version: 1,
    marks: q.marks,
    generate: () => null,
    verify: () => true,
  };
}

/** Harness issues for a question that is not built from a template (the rebuild check does not apply). */
function issuesOf(q: Question) {
  return checkQuestion(stubTemplate(q), q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id');
}

const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
const mcqs = [...pack.handwritten, ...checks] as McqQuestion[];

/** Every learner-facing string in the pack outside its questions. */
function packStrings(): string[] {
  const out: string[] = [pack.topic.title, pack.topic.summary, pack.topic.unitTitle];
  for (const c of pack.concepts) out.push(c.title, c.oneLiner);
  for (const c of pack.cards) out.push(c.front, c.back, c.example, c.usualMistake);
  for (const g of pack.glossary) out.push(g.term, g.definition);
  for (const l of pack.ladder) out.push(l.title);
  for (const b of pack.lesson) {
    switch (b.type) {
      case 'text':
      case 'why':
        out.push(b.md);
        break;
      case 'example':
        out.push(b.title, b.md);
        break;
      case 'steps':
        out.push(b.title, ...b.steps.flatMap((s) => [s.title, s.md]));
        break;
      case 'table':
        out.push(...b.table.head, ...b.table.rows.flat());
        if (b.table.caption !== undefined) out.push(b.table.caption);
        break;
      case 'diagram':
        out.push(b.alt);
        break;
      case 'check':
        break;
    }
  }
  return out;
}

const answerOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;

describe('Q28 topic pack', () => {
  it('Q28 pack validates and matches the syllabus and the blueprint', () => {
    const result = validatePack(pack);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(pack.topic).toMatchObject({ id: 'Q28', courseId: 'P03' });
    const entry = SYLLABUS.find((t) => t.id === 'Q28');
    expect(entry).toMatchObject({ courseId: 'P03', unitId: pack.topic.unitId, unitTitle: pack.topic.unitTitle, title: pack.topic.title });
    const chapters = blueprintOf('P03').filter((c) => c.topicIds.includes('Q28'));
    expect(chapters.map((c) => c.id)).toEqual(['P03-M5']);
    expect(pack.concepts.map((c) => c.id)).toEqual(CONCEPT_IDS);
    for (const c of pack.concepts) {
      expect(c.title.length, c.id).toBeLessThanOrEqual(45);
      expect(c.oneLiner).not.toContain('\n');
      expect(c.links.length).toBeGreaterThan(0);
      expect(c.links).not.toContain(c.id);
    }
    expect(pack.cards).toHaveLength(15);
    for (const id of CONCEPT_IDS) expect(pack.cards.some((c) => c.conceptId === id), id).toBe(true);
    expect(new Set(pack.glossary.map((g) => g.term)).size).toBe(pack.glossary.length);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
  });

  it('cards each carry a worked example with figures and a usual mistake', () => {
    expect(new Set(pack.cards.map((c) => c.id)).size).toBe(15);
    for (const c of pack.cards) {
      expect(c.example, c.id).toMatch(/\d/);
      expect(c.usualMistake.length, c.id).toBeGreaterThan(20);
      expect(c.back, c.id).not.toMatch(/as above|previous card/i);
    }
  });

  it('has 6 hand-written four-option questions across the three difficulties', () => {
    expect(pack.handwritten.map((q) => q.id)).toEqual(Array.from({ length: 6 }, (_, i) => `hw:Q28:${String(i + 1).padStart(2, '0')}`));
    for (const q of pack.handwritten) {
      expect(q.kind, q.id).toBe('mcq');
      expect(q.marks, q.id).toBe(1);
      expect(q.topicId, q.id).toBe('Q28');
    }
    for (const d of ['easy', 'medium', 'complex'] as Difficulty[]) expect(pack.handwritten.some((q) => q.difficulty === d), d).toBe(true);
  });

  it('ladder has the ten levels with the agreed kinds, counts and pass marks', () => {
    expect(pack.ladder.map((l) => [l.id, l.kind, l.count, l.passMark])).toEqual(LADDER);
    expect(pack.ladder.find((l) => l.kind === 'guided')?.hintsOpen).toBe(true);
    expect(pack.ladder.find((l) => l.kind === 'challenge')?.timerSeconds).toBe(60);
  });

  it('Q28 pack references existing templates', () => {
    const ids = new Set(templates.map((t) => t.id));
    const referenced = pack.ladder.flatMap((l) => l.source.templateIds ?? []);
    expect(referenced.length).toBeGreaterThan(0);
    expect(referenced.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('every question level draws from a non-empty pool of templates that match its filters', () => {
    for (const level of pack.ladder.slice(2)) {
      const { templateIds, difficulty, kinds, conceptIds } = level.source;
      const pool = templates.filter(
        (t) =>
          (!templateIds || templateIds.includes(t.id)) &&
          (!difficulty || difficulty.includes(t.difficulty)) &&
          (!kinds || kinds.includes(t.kind)) &&
          (!conceptIds || conceptIds.includes(t.conceptId)),
      );
      expect(pool.length, level.id).toBeGreaterThan(0);
      if (templateIds) expect(pool.length, level.id).toBe(templateIds.length);
      expect((level.source.handwrittenIds ?? []).length, level.id).toBeLessThan(level.count);
    }
  });

  it('has at least 18 templates, all MCQ, and at least five at each difficulty', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(templates.every((t) => t.kind === 'mcq')).toBe(true);
    for (const d of ['easy', 'medium', 'complex'] as Difficulty[]) {
      expect(templates.filter((t) => t.kind === 'mcq' && t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    }
  });

  it('every concept is practised by at least two templates', () => {
    for (const id of CONCEPT_IDS) expect(templates.filter((t) => t.conceptId === id).length, id).toBeGreaterThanOrEqual(2);
  });

  it('every hand-written question is reachable from a ladder level of a fitting difficulty', () => {
    for (const q of pack.handwritten) {
      const levels = pack.ladder.filter((l) => l.source.handwrittenIds?.includes(q.id));
      expect(levels.length, q.id).toBeGreaterThan(0);
      for (const l of levels) {
        if (l.source.difficulty) expect(l.source.difficulty, `${q.id} in ${l.id}`).toContain(q.difficulty);
        if (l.source.kinds) expect(l.source.kinds, `${q.id} in ${l.id}`).toContain(q.kind);
      }
    }
  });

  it('hand-written questions and lesson checks pass checkQuestion text and shape rules', () => {
    expect(checks).toHaveLength(2);
    for (const q of mcqs) {
      expect(issuesOf(q), q.id).toEqual([]);
      expect(q.options.map((o) => o.id), q.id).toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(4);
      expect(q.errors.filter((e) => e.key === true), q.id).toHaveLength(1);
      expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
    }
  });

  it('every hand-written question is markable with its own answer', () => {
    for (const q of mcqs) {
      expect(mark(q, { kind: 'mcq', option: q.answer }), q.id).toMatchObject({ correct: true, score: 1, maxScore: 1 });
      for (const e of q.errors) {
        const wrong = mark(q, { kind: 'mcq', option: e.value });
        expect(wrong.correct, `${q.id}: ${e.mistake}`).toBe(false);
        expect(wrong.feedback?.mistake, q.id).toBe(e.mistake);
      }
    }
  });

  it('hand-written answers are right when worked from their own figures', () => {
    const a = (n: number) => answerOf(pack.handwritten.find((q) => q.id === `hw:Q28:0${n}`) as McqQuestion);
    expect(a(1)).toContain('far below');
    expect(a(2)).toBe(String(45 + (45 - 32)));
    expect(a(3)).toBe(toDecimals(4.5 / Math.sqrt(81), 2));
    expect(a(4)).toBe(toDecimals((3 * -3) / (0.25 * 48), 2).replace('-', '−'));
    expect(a(5)).toBe(toDecimals((3 - 1) / (3 + 1), 2));
    // Q₁ = 37 and Q₃ = 77 give the stated range and coefficient.
    expect(a(6)).toBe('37');
    expect((77 + 37 - 2 * 52) / (77 - 37)).toBe(0.25);
    expect(answerOf(checks[1] as McqQuestion)).toBe(toDecimals((26 + 10 - 28) / (26 - 10), 2));
  });

  it('the lesson table and worked example agree with a fresh calculation', () => {
    const mean = (xs: number[]) => xs.reduce((p, c) => p + c, 0) / xs.length;
    const table = pack.lesson.find((b) => b.type === 'table');
    if (table?.type !== 'table') throw new Error('no table');
    for (const r of table.table.rows) {
      const xs = (r[1] ?? '').split(', ').map(Number);
      const mode = xs.find((x, i) => xs.indexOf(x) !== i);
      expect([mean(xs), xs[2], mode].map(String), r[0]).toEqual([r[2], r[3], r[4]]);
    }
    const xs = [16, 17, 17, 18, 20, 25, 27];
    const sd = Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)));
    expect([(mean(xs) - 17) / sd, (3 * (mean(xs) - 18)) / sd, (25 + 17 - 36) / (25 - 17)]).toEqual([0.75, 1.5, 0.75]);
  });

  it('hand-written answer letters are not bunched on one letter', () => {
    const letters = pack.handwritten.map((q) => (q as McqQuestion).answer);
    for (const l of ['a', 'b', 'c', 'd']) expect(letters.filter((x) => x === l).length, l).toBeLessThanOrEqual(3);
  });

  it('pack text follows the text rules and names no source', () => {
    const strings = [...packStrings(), ...mcqs.flatMap(visibleStrings)];
    const terms = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
    for (const s of strings) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      // The message names no term and no text, so a failure does not print what matched.
      expect(terms.some((t) => s.toLowerCase().includes(t)), 'a pack string contains a denylisted term').toBe(false);
      expect(s, s).not.toMatch(/study material|textbook|publisher|author|the book\b|\bpage \d|\bp\. \d|edition/i);
    }
  });
});
