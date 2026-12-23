/** Checks shared by the tests of topics E24 to E28: the pack, the harness and the shape of every question. */
import { expect, it } from 'vitest';
import { placementErrors, validatePack } from '@/content/schema';
import type { Difficulty, McqQuestion, Question, TopicPack } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { TEXT_RULES, checkQuestion, runHarness, visibleStrings } from '@/generators/harness';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();
export const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
export const keyText = (q: McqQuestion) => q.options.find((o) => o.id === q.errors.find((e) => e.key === true)?.value)?.text ?? '';
export const num = (s: string | undefined) => Number(/\d[\d,]*(\.\d+)?/.exec(s ?? '')?.[0].replace(/,/g, '') ?? NaN);
export const nums = (s: string) => [...s.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
export const rowsOf = (q: McqQuestion, t = 0) => q.prompt.tables?.[t]?.rows ?? [];

export function builderFor(templates: Template[]) {
  return (id: string, seed: number): McqQuestion => {
    const t = templates.find((x) => x.id === id);
    if (!t) throw new Error(`no template ${id}`);
    return buildQuestion(t, seed).question as McqQuestion;
  };
}

/** Checks one numeric template over many seeds: `work` gives the answer and the key slip from the printed question. */
export function checkFigures(templates: Template[], id: string, work: (q: McqQuestion) => { answer: number; key: number }, tolerance = 0.5000001): void {
  const build = builderFor(templates);
  for (let seed = 1; seed <= 300; seed++) {
    const q = build(id, seed);
    const { answer, key } = work(q);
    expect(Math.abs(num(answerText(q)) - answer), `${id} seed ${seed} answer`).toBeLessThanOrEqual(1e-6);
    expect(Math.abs(num(keyText(q)) - key), `${id} seed ${seed} key`).toBeLessThanOrEqual(tolerance);
  }
}

function packStrings(pack: TopicPack): string[] {
  const out = [pack.topic.title, pack.topic.summary];
  for (const c of pack.concepts) out.push(c.title, c.oneLiner);
  for (const c of pack.cards) out.push(c.front, c.back, c.example, c.usualMistake);
  for (const g of pack.glossary) out.push(g.term, g.definition);
  for (const l of pack.ladder) out.push(l.title);
  for (const b of pack.lesson) {
    if (b.type === 'text' || b.type === 'why') out.push(b.md);
    else if (b.type === 'example') out.push(b.title, b.md);
    else if (b.type === 'steps') out.push(b.title, ...b.steps.flatMap((s) => [s.title, s.md]));
    else if (b.type === 'table') out.push(...b.table.head, ...b.table.rows.flat(), ...(b.table.caption === undefined ? [] : [b.table.caption]));
  }
  return out;
}

export function topicSuite(pack: TopicPack, templates: Template[], theory: boolean): void {
  const id = pack.topic.id;
  const build = builderFor(templates);
  const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
  const own = [...pack.handwritten, ...checks] as McqQuestion[];

  it('pack validates, agrees with the map of the course and has the planned size', () => {
    const result = validatePack(pack);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(placementErrors(pack)).toEqual([]);
    expect(pack.concepts.length).toBeGreaterThanOrEqual(5);
    expect(pack.concepts.length).toBeLessThanOrEqual(8);
    expect(pack.cards.length).toBeGreaterThanOrEqual(theory ? 15 : 12);
    expect(pack.glossary.length).toBeGreaterThanOrEqual(8);
    expect(pack.handwritten.length).toBeGreaterThanOrEqual(4);
    expect(pack.handwritten.length).toBeLessThanOrEqual(6);
    for (const c of pack.concepts) {
      expect(pack.cards.some((k) => k.conceptId === c.id), `card for ${c.id}`).toBe(true);
      expect(templates.filter((t) => t.conceptId === c.id).length, `templates for ${c.id}`).toBeGreaterThanOrEqual(2);
      expect(c.links).not.toContain(c.id);
    }
  });

  it('has enough templates at each difficulty', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    expect(templates.every((t) => t.topicId === id && t.kind === 'mcq')).toBe(true);
    for (const d of ['easy', 'medium', 'complex'] as Difficulty[]) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
  });

  it('every ladder level has questions to draw, and every hand-written question is used', () => {
    const ids = new Set(templates.map((t) => t.id));
    for (const l of pack.ladder.slice(2)) {
      const s = l.source;
      expect((s.templateIds ?? []).filter((x) => !ids.has(x)), l.id).toEqual([]);
      const pool = templates.filter((t) => (!s.templateIds || s.templateIds.includes(t.id)) && (!s.difficulty || s.difficulty.includes(t.difficulty)) && (!s.conceptIds || s.conceptIds.includes(t.conceptId)));
      expect(pool.length, l.id).toBeGreaterThan(0);
    }
    const used = new Set(pack.ladder.flatMap((l) => l.source.handwrittenIds ?? []));
    expect(pack.handwritten.filter((q) => !used.has(q.id)).map((q) => q.id)).toEqual([]);
  });

  it('hand-written questions are well formed and mark correctly', () => {
    for (const q of own) {
      const stub = { ...q, version: 1, id: q.templateId, generate: () => null, verify: () => true } as unknown as Template;
      expect(checkQuestion(stub, q as Question, 1, { seeds: 1, maxRejectRate: 1, denylist: DENYLIST }).filter((i) => i.rule !== 'stable-id'), q.id).toEqual([]);
      expect(new Set(q.options.map((o) => o.text)).size, q.id).toBe(4);
      expect(q.errors.filter((e) => e.key === true), q.id).toHaveLength(1);
      expect(q.errors.map((e) => e.value).sort(), q.id).toEqual(q.options.map((o) => o.id).filter((o) => o !== q.answer));
      expect(mark(q, { kind: 'mcq', option: q.answer }), q.id).toMatchObject({ correct: true, score: 1 });
    }
    expect(new Set(pack.handwritten.map((q) => (q as McqQuestion).answer)).size).toBeGreaterThanOrEqual(3);
  });

  it('pack text follows the text rules and names no source', () => {
    const terms = DENYLIST.map((t) => t.toLowerCase()).filter((t) => t !== '');
    for (const s of [...packStrings(pack), ...own.flatMap(visibleStrings)]) {
      for (const rule of TEXT_RULES) expect(rule.test(s), `${rule.name}: ${s}`).toBe(false);
      expect(terms.some((t) => s.toLowerCase().includes(t)), 'a pack string contains a denylisted term').toBe(false);
      expect(s).not.toMatch(/study material|textbook|publisher|\bpage \d|edition|the book/i);
    }
  });

  it('all templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 60_000);

  it('every question has four distinct options, one key mistake and a verify that rejects any other answer', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 80; seed++) {
        const q = build(t.id, seed);
        const where = `${t.id} seed ${seed}`;
        expect(new Set(q.options.map((o) => o.text.toLowerCase())).size, where).toBe(4);
        expect(q.errors.filter((e) => e.key === true), where).toHaveLength(1);
        for (const o of q.options) expect(t.verify({ ...q, answer: o.id }), `${where} answer ${o.id}`).toBe(o.id === q.answer);
      }
    }
  });

  it('the place and the length of an option do not give the answer away', () => {
    for (const t of templates) {
      const letters: Record<string, number> = { a: 0, b: 0, c: 0, d: 0 };
      let longest = 0;
      let shortest = 0;
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) {
        const q = build(t.id, seed);
        letters[q.answer] = (letters[q.answer] ?? 0) + 1;
        const right = answerText(q).length;
        const others = q.options.filter((o) => o.id !== q.answer).map((o) => o.text.length);
        if (others.every((n) => right > n + 3)) longest += 1;
        if (others.every((n) => right < n - 3)) shortest += 1;
        seen.add(`${q.prompt.text}|${JSON.stringify(q.prompt.tables ?? '')}|${answerText(q)}`);
      }
      for (const [l, n] of Object.entries(letters)) expect(n / 400, `${t.id} letter ${l}`).toBeGreaterThanOrEqual(0.15);
      expect(longest / 400, `${t.id} longest`).toBeLessThanOrEqual(0.5);
      expect(shortest / 400, `${t.id} shortest`).toBeLessThanOrEqual(0.5);
      expect(seen.size, `${t.id} different questions`).toBeGreaterThanOrEqual(8);
    }
  });
}
