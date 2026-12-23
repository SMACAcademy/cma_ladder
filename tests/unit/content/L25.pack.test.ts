import { describe, expect, it } from 'vitest';
import { pack } from '@/content/L/L25.pack';
import { placementErrors, validatePack } from '@/content/schema';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/L/L25';
import { FRAME } from '@/generators/L/L25.shared';
import type { Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();
const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question as McqQuestion] : []));
const questions = [...(pack.handwritten as McqQuestion[]), ...checks];
const answerOf = (n: number) => {
  const q = pack.handwritten[n - 1] as McqQuestion;
  return q.options.find((o) => o.id === q.answer)?.text;
};

/** Every string of the pack outside its questions. */
function strings(x: unknown, key = ''): string[] {
  if (typeof x === 'string') return ['type', 'id', 'kind', 'conceptId'].includes(key) ? [] : [x];
  if (Array.isArray(x)) return x.flatMap((v) => strings(v, key));
  if (typeof x === 'object' && x !== null) return Object.entries(x).flatMap(([k, v]) => (k === 'question' || k === 'handwritten' || k === 'source' ? [] : strings(v, k)));
  return [];
}

describe('L25 pack', () => {
  it('is valid, sits where the course map puts it and has the size asked for', () => {
    const r = validatePack(pack);
    expect(r.ok ? [] : r.errors).toEqual([]);
    expect(placementErrors(pack)).toEqual([]);
    expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
    expect(pack.concepts.length).toBeLessThanOrEqual(8);
    expect(pack.cards.length).toBeGreaterThanOrEqual(15);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
    expect(pack.handwritten.length).toBeLessThanOrEqual(6);
    expect(pack.lesson.some((b) => b.type === 'example')).toBe(true);
    for (const c of pack.concepts) expect(pack.cards.filter((k) => k.conceptId === c.id).length, c.id).toBeGreaterThanOrEqual(1);
  });

  it('draws every level from templates that exist and fit', () => {
    for (const level of pack.ladder.slice(2)) {
      const s = level.source;
      for (const id of s.templateIds ?? []) expect(templates.some((t) => t.id === id), id).toBe(true);
      const pool = templates.filter((t) => (!s.templateIds || s.templateIds.includes(t.id)) && (!s.difficulty || s.difficulty.includes(t.difficulty)) && (!s.kinds || s.kinds.includes(t.kind)) && (!s.conceptIds || s.conceptIds.includes(t.conceptId)));
      expect(pool.length, level.id).toBeGreaterThanOrEqual(3);
    }
    const used = pack.ladder.flatMap((l) => l.source.handwrittenIds ?? []);
    for (const q of pack.handwritten) expect(used, q.id).toContain(q.id);
  });

  it('has sound hand-written and lesson questions', () => {
    for (const q of questions) {
      const stub: Template = { id: q.templateId, topicId: q.topicId, conceptId: q.conceptId, kind: q.kind, difficulty: q.difficulty, version: 1, marks: q.marks, generate: () => null, verify: () => true };
      expect(checkQuestion(stub, q, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id'), q.id).toEqual([]);
      expect(q.conventions[0]).toBe(FRAME);
      expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
      expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
      expect(mark(q, { kind: 'mcq', option: q.answer }).score).toBe(q.marks);
      for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake).toBe(e.mistake);
    }
  });

  it('keeps to the text rules and names no source', () => {
    const banned = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
    for (const s of [...strings(pack), ...questions.flatMap(visibleStrings)]) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      expect(banned.some((t) => s.toLowerCase().includes(t)), 'denylisted term').toBe(false);
      expect(s).not.toMatch(/study material|textbook|publisher|\bauthor\b|the book|\bpage \d|edition|\bv\.\s|\bvs\.?\s/i);
    }
  });

  it('has figures and dates that work out', () => {
    const d = (s: string) => Date.parse(`${s} UTC`);
    const plus = (s: string, n: number) => d(s) + n * 86_400_000;
    expect(answerOf(1)).toMatch(/^No, as a promised donation/);
    expect(plus('6 October 2026', 16)).toBe(d('22 October 2026'));
    expect(answerOf(2)).toBe('22 November 2026');
    expect(answerOf(3)).toMatch(/^Presume the debt/);
    expect(900000 - 750000 * 0.2).toBe(750000);
    expect(answerOf(4)).toBe('₹ 7,50,000');
    expect(answerOf(5)).toBe('The company, Balan and Esha');
    expect([plus('3 June 2026', 30), plus('24 June 2026', 15)]).toEqual([d('3 July 2026'), d('9 July 2026')]);
  });
});
