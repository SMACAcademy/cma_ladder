import { describe, expect, it } from 'vitest';
import type { McqQuestion, OptionId } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/M/M06';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

/** Template, words of a printed scene and the answer, keyed by hand apart from the banks. */
const KEYED: [name: string, words: RegExp, answer: string | RegExp][] = [
  ['monitoring-or-evaluation', /every week/, 'First: monitoring; Second: evaluation'],
  ['monitoring-type', /complaint box/, 'Beneficiary monitoring'],
  ['monitoring-type', /labour law/, 'Compliance monitoring'],
  ['monitoring-type', /able to read/, 'Results (impact) monitoring'],
  ['control-step', /60 calls/, 'Setting standards'],
  ['control-step', /worn blade/, 'Taking corrective action'],
  ['control-timing', /sack of flour/, 'Feedforward control'],
  ['control-timing', /turns the valve/, 'Concurrent control'],
  ['control-timing', /festival sale/, 'Feedback control'],
  ['critical-or-exception', /three key areas/, 'First: critical point control; Second: control by exception'],
  ['control-technique', /cover all its costs/, 'Break-even analysis'],
  ['control-technique', /outside firm/, 'Management audit'],
  ['monitoring-order', /just after this one: Record information/, 'Store information'],
  ['control-principle', /tenth of the cost/, 'Economy'],
  ['control-principle', /plain chart/, 'Easy to understand'],
  ['monitoring-case', /toilets/, 'Results (impact) monitoring'],
  ['control-case', /beats the target/, 'Whether the standard was set too low'],
  ['control-case', /do your best/, 'Setting standards'],
];

const byName = (name: string) => {
  const t = templates.find((x) => x.id === `M06.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (t: Template, seed: number) => buildQuestion(t, seed).question as McqQuestion;
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const wrongTexts = (q: McqQuestion) => q.options.filter((o) => o.id !== q.answer).map((o) => o.text);

describe('M06 generators', () => {
  it('meets the Foundation minimums and covers every concept twice', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    for (const t of templates) expect([t.kind, t.topicId, t.marks], t.id).toEqual(['mcq', 'M06', 1]);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    for (const c of CONCEPTS) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
    expect(templates.filter((t) => !CONCEPTS.includes(t.conceptId))).toEqual([]);
  });

  it('all templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 60_000);

  it('four distinct options, one key mistake, and marking agrees', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 60; seed++) {
        const q = build(t, seed);
        const at = `${t.id} seed ${seed}`;
        expect(new Set(q.options.map((o) => o.text.toLowerCase())).size, at).toBe(4);
        expect(q.errors.filter((e) => e.key === true), at).toHaveLength(1);
        expect(q.errors.map((e) => e.value).sort(), at).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
        expect(mark(q, { kind: 'mcq', option: q.answer }).correct, at).toBe(true);
        for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, at).toBe(e.mistake);
      }
    }
  });

  it('verify rejects a question whose answer has been changed', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 20; seed++) {
        const q = build(t, seed);
        for (const e of q.errors) expect(t.verify({ ...q, answer: e.value as OptionId }), `${t.id} seed ${seed}`).toBe(false);
      }
    }
  });

  it('a new seed is a new question: at least 8 different ones in 40 seeds', () => {
    for (const t of templates) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) {
        const q = build(t, seed);
        seen.add([q.prompt.text, JSON.stringify(q.prompt.tables ?? []), ...q.options.map((o) => o.text).sort()].join('|'));
      }
      expect(seen.size, t.id).toBeGreaterThanOrEqual(8);
    }
  });

  it('answers are spread over a to d, and length does not give them away', () => {
    for (const t of templates) {
      const tally: Record<OptionId, number> = { a: 0, b: 0, c: 0, d: 0 };
      let longest = 0;
      let shortest = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = build(t, seed);
        tally[q.answer] += 1;
        const mine = answerText(q).length;
        if (wrongTexts(q).every((x) => x.length < mine)) longest += 1;
        if (wrongTexts(q).every((x) => x.length > mine)) shortest += 1;
      }
      for (const [letter, n] of Object.entries(tally)) {
        expect(n / 300, `${t.id} letter ${letter}`).toBeGreaterThanOrEqual(0.15);
        expect(n / 300, `${t.id} letter ${letter}`).toBeLessThanOrEqual(0.36);
      }
      expect(longest / 300, `${t.id}: the answer is too often the longest`).toBeLessThanOrEqual(0.55);
      expect(shortest / 300, `${t.id}: the answer is too often the shortest`).toBeLessThanOrEqual(0.55);
    }
  });

  it('keyed answers agree with a key written by hand', () => {
    for (const [name, words, answer] of KEYED) {
      let met = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = build(byName(name), seed);
        if (!words.test(q.prompt.text)) continue;
        met += 1;
        if (typeof answer === 'string') expect(answerText(q), `${name} seed ${seed}`).toBe(answer);
        else expect(answerText(q), `${name} seed ${seed}`).toMatch(answer);
      }
      expect(met, `${name} ${String(words)}`).toBeGreaterThan(0);
    }
  });

  it('no text names a source', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 20; seed++) {
        for (const s of visibleStrings(build(t, seed))) expect(s, t.id).not.toMatch(/study material|textbook|publisher|\bedition\b|the book\b|as given in/i);
      }
    }
  });

  it('figures, worked again from the printed tables', () => {
    const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
    for (let seed = 1; seed <= 200; seed++) {
      const d = build(byName('deviation-percent'), seed);
      const [s, a] = (d.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1])) as [number, number];
      expect(num(answerText(d)), `deviation ${seed}`).toBeCloseTo(Math.abs((a * 100) / s - 100), 2);

      const v = build(byName('target-volume'), seed);
      const [price, variable, fixed, profit] = (v.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1])) as [number, number, number, number];
      const units = num(answerText(v));
      expect(units * price - units * variable - fixed, `volume ${seed}`).toBe(profit);

      const e = build(byName('exception-report'), seed);
      const limit = Number(/more than (\d+)%/.exec(e.prompt.text)?.[1]);
      const rows = e.prompt.tables?.[0]?.rows ?? [];
      const out = rows.filter((r) => num(r[2]) > (num(r[1]) * (100 + limit)) / 100 || num(r[2]) < (num(r[1]) * (100 - limit)) / 100);
      expect(out.map((r) => r[0]), `exception ${seed}`).toEqual([answerText(e)]);
    }
  });
});
