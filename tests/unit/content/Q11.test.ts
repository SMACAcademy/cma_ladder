import { describe, expect, it } from 'vitest';
import type { Difficulty, McqQuestion, OptionId } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness } from '@/generators/harness';
import { templates } from '@/generators/Q/Q11';
import { inSetExpr, sameSetExpr } from '@/generators/Q/Q11.sets';
import { choose, parseSet, setText, setsIn, twoTo } from '@/generators/Q/Q11.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

/** Template id, difficulty and concept, as planned. */
const PLAN: [string, Difficulty, string][] = [
  ['Q11.set-operation', 'easy', 'c1'],
  ['Q11.set-terms', 'easy', 'c1'],
  ['Q11.two-set-count', 'easy', 'c2'],
  ['Q11.power-set-count', 'easy', 'c4'],
  ['Q11.ordered-pair', 'easy', 'c5'],
  ['Q11.list-from-rule', 'easy', 'c9'],
  ['Q11.kind-of-set', 'easy', 'c9'],
  ['Q11.set-laws', 'medium', 'c1'],
  ['Q11.two-set-neither', 'medium', 'c2'],
  ['Q11.three-set-union', 'medium', 'c3'],
  ['Q11.three-set-exactly', 'medium', 'c3'],
  ['Q11.subsets-with-condition', 'medium', 'c4'],
  ['Q11.product-of-overlaps', 'medium', 'c5'],
  ['Q11.equal-or-equivalent', 'medium', 'c9'],
  ['Q11.elements-from-rule', 'medium', 'c9'],
  ['Q11.two-set-percent', 'complex', 'c2'],
  ['Q11.three-set-none', 'complex', 'c3'],
  ['Q11.three-set-only-one', 'complex', 'c3'],
  ['Q11.subsets-by-size', 'complex', 'c4'],
  ['Q11.region-size', 'complex', 'c1'],
  ['Q11.divisible-by-either', 'complex', 'c2'],
];

/** Templates whose options are figures built by `numericMcq` (minimum gap and ten-times rules). */
const NUMERIC = new Set([
  'Q11.two-set-count',
  'Q11.two-set-neither',
  'Q11.two-set-percent',
  'Q11.three-set-union',
  'Q11.three-set-exactly',
  'Q11.three-set-none',
  'Q11.three-set-only-one',
  'Q11.region-size',
  'Q11.divisible-by-either',
]);

function byId(id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

const build = (id: string, seed: number) => buildQuestion(byId(id), seed).question as McqQuestion;
const each = (fn: (t: Template, q: McqQuestion, seed: number) => void, seeds = 50) => {
  for (const t of templates) for (let seed = 1; seed <= seeds; seed++) fn(t, buildQuestion(t, seed).question as McqQuestion, seed);
};
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const num = (s: string | undefined) => Number(/\d[\d,]*(\.\d+)?/.exec(s ?? '')?.[0].replace(/,/g, '') ?? NaN);
const rowValue = (q: McqQuestion, label: string) => num(q.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[1]);

describe('Q11 sets generators', () => {
  it('Q11 has 21 templates as planned, all one-mark MCQs', () => {
    expect(templates.map((t) => t.id)).toEqual(PLAN.map(([id]) => id));
    for (const [id, difficulty, conceptId] of PLAN) {
      const t = byId(id);
      expect(t.kind, id).toBe('mcq');
      expect(t.difficulty, id).toBe(difficulty);
      expect(t.conceptId, id).toBe(conceptId);
      expect(t.topicId, id).toBe('Q11');
      expect(t.marks, id).toBe(1);
    }
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(6);
  });

  it('all Q11 templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 120_000);

  it('every option list has 4 distinct options, one key mistake, and a mistake for each wrong option', () => {
    each((t, q, seed) => {
      const where = `${t.id} seed ${seed}`;
      expect(q.options.map((o) => o.id), where).toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(q.options.map((o) => o.text)).size, where).toBe(4);
      const keys = q.errors.filter((e) => e.key === true);
      expect(keys, where).toHaveLength(1);
      expect(q.errors.map((e) => e.value).sort(), where).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
      for (const e of q.errors) {
        expect(e.mistake.length, where).toBeGreaterThan(10);
        expect(e.why.length, where).toBeGreaterThan(10);
      }
    }, 100);
  });

  it('the correct option scores full marks and the key mistake gives its feedback', () => {
    each((t, q, seed) => {
      const where = `${t.id} seed ${seed}`;
      expect(mark(q, { kind: 'mcq', option: q.answer }), where).toMatchObject({ correct: true, score: 1, maxScore: 1 });
      const key = q.errors.find((e) => e.key === true);
      const r = mark(q, { kind: 'mcq', option: key?.value as OptionId });
      expect(r.correct, where).toBe(false);
      expect(r.feedback?.mistake, where).toBe(key?.mistake);
    });
  });

  it('answer letters are spread across a to d', () => {
    for (const t of templates) {
      const tally: Record<OptionId, number> = { a: 0, b: 0, c: 0, d: 0 };
      for (let seed = 1; seed <= 300; seed++) tally[build(t.id, seed).answer] += 1;
      for (const [letter, n] of Object.entries(tally)) {
        expect(n / 300, `${t.id} letter ${letter}`).toBeGreaterThanOrEqual(0.15);
        expect(n / 300, `${t.id} letter ${letter}`).toBeLessThanOrEqual(0.35);
      }
    }
  });

  it('every verify rejects a question whose answer has been moved to another option', () => {
    for (const t of templates) {
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const q = build(t.id, seed);
        expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
        for (const o of q.options.filter((x) => x.id !== q.answer)) {
          expect(t.verify({ ...q, answer: o.id }), `${t.id} seed ${seed} moved to ${o.id}`).toBe(false);
        }
      }
    }
  });

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) prompts.add(build(t.id, seed).prompt.text);
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });

  it('no question needs a diagram, and complement questions say what the notation means', () => {
    each((t, q, seed) => {
      const said = [q.prompt.text, ...q.conventions].join(' ');
      expect(said, `${t.id} seed ${seed}`).not.toMatch(/diagram shows|shown in the diagram|figure below|shaded/i);
      if (/A′|′/.test(q.prompt.text)) expect(q.conventions.join(' ')).toMatch(/complement/);
    });
  });

  it('every numeric option list keeps the minimum gap and stays within ten times the answer', () => {
    for (const id of NUMERIC) {
      for (let seed = 1; seed <= 300; seed++) {
        const q = build(id, seed);
        const answer = num(answerText(q));
        const gap = Math.max(2, 0.005 * answer);
        const values = q.options.map((o) => num(o.text));
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) expect(Math.abs((values[i] as number) - (values[j] as number)), `${id} seed ${seed}`).toBeGreaterThanOrEqual(gap - 1e-9);
          expect(values[i] as number, `${id} seed ${seed}`).toBeLessThanOrEqual(10 * answer);
          expect(values[i] as number, `${id} seed ${seed}`).toBeGreaterThanOrEqual(answer / 10);
        }
      }
    }
  });

  it('the correct figure does not sit in one place among the sorted options', () => {
    for (const id of NUMERIC) {
      const tally = [0, 0, 0, 0];
      for (let seed = 1; seed <= 300; seed++) {
        const q = build(id, seed);
        const answer = num(answerText(q));
        tally[q.options.map((o) => num(o.text)).filter((v) => v < answer).length]! += 1;
      }
      expect(Math.max(...tally) / 300, `${id} ${tally.join('/')}`).toBeLessThanOrEqual(0.7);
    }
  });

  // ------------------------------------------------------------ hand checks

  it('the shared notation helpers print and read back as expected', () => {
    expect(setText([5, 1, 3])).toBe('{1, 3, 5}');
    expect(setText([])).toBe('∅');
    expect(parseSet('{a, e, i}')).toEqual(['a', 'e', 'i']);
    expect(setsIn('U = {1, 2, 3}, A = {1} and B = ∅.').get('B')).toEqual([]);
    expect(twoTo(10)).toBe(1024);
    expect(choose(6, 2)).toBe(15);
  });

  it('set laws hold region by region, and De Morgan’s laws are told apart from their slips', () => {
    expect(sameSetExpr('(A ∪ B)′', 'A′ ∩ B′')).toBe(true);
    expect(sameSetExpr('(A ∪ B)′', 'A′ ∪ B′')).toBe(false);
    expect(sameSetExpr('A − B', 'A ∩ B′')).toBe(true);
    expect(sameSetExpr('A ∪ (B ∩ C)', '(A ∪ B) ∩ (A ∪ C)')).toBe(true);
    expect(sameSetExpr('A ∪ (B ∩ C)', '(A ∩ B) ∪ (A ∩ C)')).toBe(false);
    expect(inSetExpr('A ∩ A′', { A: true, B: false, C: false })).toBe(false);
  });

  it('two-group answers agree with n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build('Q11.two-set-neither', seed);
      const N = rowValue(q, 'People surveyed');
      const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).slice(1, 3).map((r) => num(r[1])) as [number, number];
      const both = rowValue(q, 'Who do both');
      const neither = rowValue(q, 'Who do neither');
      const answer = num(answerText(q));
      if (Number.isFinite(both)) expect(answer, `seed ${seed}`).toBe(N - (a + b - both));
      else expect(answer, `seed ${seed}`).toBe(a + b - (N - neither));
    }
  });

  it('three-group answers agree with the three-set rule', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build('Q11.three-set-union', seed);
      const [A, B, C, AB, BC, CA, ABC] = ['n(A)', 'n(B)', 'n(C)', 'n(A ∩ B)', 'n(B ∩ C)', 'n(C ∩ A)', 'n(A ∩ B ∩ C)'].map((l) => rowValue(q, l)) as number[];
      expect(num(answerText(q)), `seed ${seed}`).toBe(A! + B! + C! - AB! - BC! - CA! + ABC!);
      const none = build('Q11.three-set-none', seed);
      const g = (l: string) => rowValue(none, l);
      expect(num(answerText(none)), `seed ${seed}`).toBe(
        g('People surveyed') - (g('n(A)') + g('n(B)') + g('n(C)') - g('n(A ∩ B)') - g('n(B ∩ C)') - g('n(C ∩ A)') + g('n(A ∩ B ∩ C)')),
      );
    }
  });

  it('power-set counts are powers of two of the right size', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build('Q11.power-set-count', seed);
      const n = setsIn(q.prompt.text).get('A')?.length ?? 0;
      const expected = /non-empty proper/.test(q.prompt.text) ? 2 ** n - 2 : /proper/.test(q.prompt.text) ? 2 ** n - 1 : 2 ** n;
      expect(num(answerText(q)), `seed ${seed}`).toBe(expected);
      expect(q.errors.some((e) => e.key === true), `seed ${seed}`).toBe(true);
    }
  });

  it('the named key slips match the brief: 2n for 2^n, and the overlap', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const p = build('Q11.power-set-count', seed);
      if (!/proper/.test(p.prompt.text)) expect(p.errors.find((e) => e.key === true)?.mistake).toMatch(/^Used 2 × \d+ in place of 2\^\d+\.$/);
      expect(build('Q11.two-set-count', seed).errors.find((e) => e.key === true)?.mistake).toMatch(/overlap|including those who do both|Counted those who do both/);
    }
  });

    });
