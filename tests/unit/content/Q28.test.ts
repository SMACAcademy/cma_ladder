import { describe, expect, it } from 'vitest';
import type { Difficulty, McqQuestion, OptionId } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness } from '@/generators/harness';
import { templates } from '@/generators/Q/Q28';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

/** Template id, difficulty and concept, as planned. */
const PLAN: [string, Difficulty, string][] = [
  ['Q28.shape-from-description', 'easy', 'c1'],
  ['Q28.shape-from-averages', 'easy', 'c2'],
  ['Q28.shape-from-quartiles', 'easy', 'c2'],
  ['Q28.pearson-from-mode', 'easy', 'c3'],
  ['Q28.pearson-from-median', 'easy', 'c4'],
  ['Q28.bowley-from-quartiles', 'easy', 'c5'],
  ['Q28.true-statement', 'medium', 'c1'],
  ['Q28.averages-that-fit', 'medium', 'c2'],
  ['Q28.pearson-from-variance', 'medium', 'c3'],
  ['Q28.pearson-from-sums', 'medium', 'c3'],
  ['Q28.most-skewed-group', 'medium', 'c4'],
  ['Q28.bowley-from-a-list', 'medium', 'c5'],
  ['Q28.bowley-from-quartile-deviation', 'medium', 'c5'],
  ['Q28.average-from-coefficient', 'medium', 'c6'],
  ['Q28.sd-from-coefficient', 'medium', 'c6'],
  ['Q28.median-from-bowley', 'medium', 'c6'],
  ['Q28.pearson-from-raw-figures', 'complex', 'c3'],
  ['Q28.pearson-median-from-sums', 'complex', 'c4'],
  ['Q28.bowley-from-frequency-table', 'complex', 'c5'],
  ['Q28.quartile-from-bowley', 'complex', 'c6'],
  ['Q28.average-from-cv', 'complex', 'c6'],
  ['Q28.mean-from-cv', 'complex', 'c6'],
];

/** Templates whose options are words, clock times or other text rather than one figure. */
const TEXT_OPTIONS = new Set<string>(['Q28.shape-from-description', 'Q28.shape-from-averages', 'Q28.shape-from-quartiles', 'Q28.true-statement', 'Q28.averages-that-fit', 'Q28.most-skewed-group']);

function byId(id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}
const build = (id: string, seed: number) => buildQuestion(byId(id), seed).question as McqQuestion;
const each = (fn: (t: Template, q: McqQuestion, seed: number) => void, seeds = 50) => {
  for (const t of templates) for (let seed = 1; seed <= seeds; seed++) fn(t, buildQuestion(t, seed).question as McqQuestion, seed);
};
const num = (s: string) => Number((/[−-]?\d[\d,]*(?:\.\d+)?/.exec(s.replace('₹ ', ''))?.[0] ?? 'NaN').replace('−', '-').replace(/,/g, ''));

describe('Q28 skewness generators', () => {
  it('Q28 has 22 templates as planned', () => {
    expect(templates.map((t) => t.id)).toEqual(PLAN.map(([id]) => id));
    for (const [id, difficulty, conceptId] of PLAN) {
      expect(byId(id), id).toMatchObject({ kind: 'mcq', difficulty, conceptId, topicId: 'Q28', marks: 1 });
    }
  });

  it('has at least five MCQ templates at each difficulty and two for each concept', () => {
    for (const d of ['easy', 'medium', 'complex'] as Difficulty[]) {
      expect(templates.filter((t) => t.kind === 'mcq' && t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    }
    for (const c of new Set(PLAN.map(([, , id]) => id))) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
  });

  it('all Q28 templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 60_000);

  it('every option list has exactly 4 distinct options and one key mistake', () => {
    each((t, q, seed) => {
      const where = `${t.id} seed ${seed}`;
      expect(q.options.map((o) => o.id), where).toEqual(['a', 'b', 'c', 'd']);
      expect(new Set(q.options.map((o) => o.text.toLowerCase())).size, where).toBe(4);
      const keys = q.errors.filter((e) => e.key === true);
      expect(keys, where).toHaveLength(1);
      expect(keys[0]?.value, where).not.toBe(q.answer);
      expect(q.errors.map((e) => e.value).sort(), where).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
    }, 100);
  });

  it('the correct option scores full marks and the key mistake gives its feedback', () => {
    each((t, q, seed) => {
      const where = `${t.id} seed ${seed}`;
      expect(mark(q, { kind: 'mcq', option: q.answer }), where).toMatchObject({ correct: true, score: 1, maxScore: 1 });
      const key = q.errors.find((e) => e.key === true);
      const res = mark(q, { kind: 'mcq', option: key?.value as OptionId });
      expect(res.correct, where).toBe(false);
      expect(res.feedback?.mistake, where).toBe(key?.mistake);
    });
  });

  it('figure options are shown in one format, kept apart, and any rounding is stated', () => {
    const shape = (text: string) => {
      const m = /\d[\d,]*(?:\.(\d+))?/.exec(text);
      return `${(m?.[1] ?? '').length}|${m ? text.slice(m.index + m[0].length).replace(/^ (mark|year|minute)$/, ' $1s') : text}`;
    };
    each((t, q, seed) => {
      if (TEXT_OPTIONS.has(t.id)) return;
      const where = `${t.id} seed ${seed}: ${q.options.map((o) => o.text).join(' | ')}`;
      expect(new Set(q.options.map((o) => shape(o.text))).size, where).toBe(1);
      const answer = num(q.options.find((o) => o.id === q.answer)?.text ?? '');
      for (const o of q.options) if (o.id !== q.answer) expect(Math.abs(num(o.text) - answer), where).toBeGreaterThanOrEqual(0.0049 * Math.abs(answer));
    }, 100);
  });

  it('answer letters are spread, and the answer does not sit at one place among the sorted figures', () => {
    for (const t of templates) {
      const tally: Record<OptionId, number> = { a: 0, b: 0, c: 0, d: 0 };
      const ranks = [0, 0, 0, 0];
      for (let seed = 1; seed <= 300; seed++) {
        const q = build(t.id, seed);
        tally[q.answer] += 1;
        const own = num(q.options.find((o) => o.id === q.answer)?.text ?? '');
        const rank = q.options.filter((o) => num(o.text) < own).length;
        ranks[rank] = (ranks[rank] ?? 0) + 1;
      }
      for (const [letter, n] of Object.entries(tally)) {
        expect(n / 300, `${t.id} letter ${letter}`).toBeGreaterThanOrEqual(0.15);
        expect(n / 300, `${t.id} letter ${letter}`).toBeLessThanOrEqual(0.35);
      }
      if (!TEXT_OPTIONS.has(t.id)) for (const n of ranks) expect(n / 300, `${t.id} ranks ${ranks.join(', ')}`).toBeLessThanOrEqual(0.7);
    }
  }, 30_000);

  it('every verify rejects a question whose answer has been moved to another option', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 12; seed++) {
        const q = build(t.id, seed);
        expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
        for (const o of q.options.filter((x) => x.id !== q.answer)) expect(t.verify({ ...q, answer: o.id }), `${t.id} seed ${seed} moved to ${o.id}`).toBe(false);
      }
    }
  });

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) prompts.add(JSON.stringify(build(t.id, seed).prompt));
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });
});
