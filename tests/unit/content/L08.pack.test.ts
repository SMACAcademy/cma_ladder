import { describe, expect, it } from 'vitest';
import { pack } from '@/content/L/L08.pack';
import { placementErrors, validatePack } from '@/content/schema';
import type { Question, Response } from '@/content/types';
import { templates } from '@/generators/L/L08';
import { coSuretyShares } from '@/generators/L/L08.amounts';
import type { Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();
const FRAME = 'Answer under the Indian Contract Act, 1872.';
const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
const questions: Question[] = [...pack.handwritten, ...checks];

/** The answer to each hand-written question, worked from the law and apart from the pack. */
const ANSWERS: [string, string | boolean][] = [
  ['hw:L08:02', 'A contract of indemnity'],
  ['hw:L08:03', false],
  ['hw:L08:04', '₹ 3,74,000'],
  ['hw:L08:06', 'Not discharged: mere'],
  ['hw:L08:07', '₹ 75,000'],
  ['hw:L08:08', false],
  ['hw:L08:11', 'No, as the principal debtor'],
  ['hw:L08:12', 'Nothing'],
];

/** Every string of the pack outside its questions. */
function strings(x: unknown, key = ''): string[] {
  if (typeof x === 'string') return ['type', 'id', 'kind', 'conceptId'].includes(key) ? [] : [x];
  if (Array.isArray(x)) return x.flatMap((v) => strings(v, key));
  if (typeof x === 'object' && x !== null) return Object.entries(x).flatMap(([k, v]) => (k === 'question' || k === 'handwritten' || k === 'source' ? [] : strings(v, k)));
  return [];
}

function shownAnswer(q: Question): string | boolean {
  if (q.kind === 'tf') return q.answer;
  if (q.kind === 'mcq') return q.options.find((o) => o.id === q.answer)?.text ?? '';
  throw new Error(`${q.id}: only mcq and true/false are used here`);
}

function response(q: Question): Response {
  if (q.kind === 'tf') return { kind: 'tf', value: q.answer };
  if (q.kind === 'mcq') return { kind: 'mcq', option: q.answer };
  throw new Error(`${q.id}: only mcq and true/false are used here`);
}

describe('L08 pack', () => {
  it('is valid, sits where the course map puts it and has the size asked for', () => {
    const r = validatePack(pack);
    expect(r.ok ? [] : r.errors).toEqual([]);
    expect(placementErrors(pack)).toEqual([]);
    expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
    expect(pack.concepts.length).toBeLessThanOrEqual(8);
    expect(pack.cards.length).toBeGreaterThanOrEqual(15);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
    expect(pack.lesson.some((b) => b.type === 'example')).toBe(true);
    expect(pack.lesson.some((b) => b.type === 'why')).toBe(true);
    for (const c of pack.concepts) {
      expect(pack.cards.filter((k) => k.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(1);
      expect(c.links.length, c.id).toBeGreaterThan(0);
      for (const l of c.links) expect(pack.concepts.some((x) => x.id === l && l !== c.id), `${c.id} to ${l}`).toBe(true);
    }
  });

  it('draws every level from templates that exist and fit', () => {
    for (const level of pack.ladder.slice(2)) {
      const s = level.source;
      for (const id of s.templateIds ?? []) expect(templates.some((t) => t.id === id), id).toBe(true);
      const pool = templates.filter((t) => (!s.templateIds || s.templateIds.includes(t.id)) && (!s.difficulty || s.difficulty.includes(t.difficulty)) && (!s.kinds || s.kinds.includes(t.kind)) && (!s.conceptIds || s.conceptIds.includes(t.conceptId)));
      expect(pool.length, level.id).toBeGreaterThanOrEqual(3);
      expect((s.handwrittenIds ?? []).length, level.id).toBeLessThan(level.count);
      for (const id of s.handwrittenIds ?? []) expect(pack.handwritten.some((q) => q.id === id), id).toBe(true);
    }
    const used = pack.ladder.flatMap((l) => l.source.handwrittenIds ?? []);
    for (const q of pack.handwritten) expect(used, q.id).toContain(q.id);
  });

  it('has five or more hand-written questions, mostly multiple choice, each with the answer the law gives', () => {
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(5);
    expect(pack.handwritten.filter((q) => q.kind === 'mcq').length / pack.handwritten.length).toBeGreaterThan(0.5);
    expect(pack.handwritten.map((q) => q.id)).toEqual(ANSWERS.map(([id]) => id));
    for (const [id, want] of ANSWERS) {
      const got = shownAnswer(pack.handwritten.find((q) => q.id === id) as Question);
      if (typeof want === 'boolean') expect(got, id).toBe(want);
      else expect(String(got).startsWith(want), `${id}: ${got}`).toBe(true);
    }
  });

  it('has sound hand-written and lesson questions', () => {
    expect(checks.length).toBeGreaterThanOrEqual(2);
    for (const q of questions) {
      const stub: Template = { id: q.templateId, topicId: q.topicId, conceptId: q.conceptId, kind: q.kind, difficulty: q.difficulty, version: 1, marks: q.marks, generate: () => null, verify: () => true };
      expect(checkQuestion(stub, q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id'), q.id).toEqual([]);
      expect(q.conventions, q.id).toContain(FRAME);
      expect(mark(q, response(q)).score, q.id).toBe(q.marks);
      if (q.kind === 'mcq') {
        expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
        expect(q.errors.filter((e) => e.key === true), q.id).toHaveLength(1);
        for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, q.id).toBe(e.mistake);
      }
    }
  });

  it('keeps to the text rules and names no source', () => {
    const banned = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
    for (const s of [...strings(pack), ...questions.flatMap(visibleStrings)]) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      expect(banned.some((t) => s.toLowerCase().includes(t)), 'denylisted term').toBe(false);
      expect(s).not.toMatch(/study material|textbook|publisher|\bauthors?\b|the book\b|\bpage \d|edition|\bv\.\s|\bvs\.?\s|\bs\.\s?\d|negative marking/i);
    }
  });

  it('gives co-surety figures that follow Section 147', () => {
    expect(coSuretyShares([50000, 150000, 300000], 240000)).toEqual([50000, 95000, 95000]);
    expect(coSuretyShares([60000, 120000, 240000], 210000)).toEqual([60000, 75000, 75000]);
  });
});
