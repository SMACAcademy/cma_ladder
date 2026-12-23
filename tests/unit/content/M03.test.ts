import { describe, expect, it } from 'vitest';
import type { McqQuestion, OptionId } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/M/M03';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

/** Template, words of a printed scene and the answer, keyed by hand apart from the banks. */
const KEYED: [name: string, words: RegExp, answer: string | RegExp][] = [
  ['organising-step', /writes down all the tasks/, 'Identifying the work'],
  ['organising-step', /single section/, 'Grouping the work'],
  ['organising-step', /up to ₹ 50,000/, 'Delegating authority'],
  ['principle-followed', /workshop foreman and from nobody else/, 'Unity of command'],
  ['principle-followed', /only cuts cloth/, 'Specialisation'],
  ['formal-or-informal', /tea group/, 'First: formal; Second: informal'],
  ['organisation-form', /army unit/, 'Line organisation'],
  ['organisation-form', /legal adviser/, 'Line and staff organisation'],
  ['organisation-form', /discipline from a third/, 'Functional organisation'],
  ['authority-terms', /packing 500 boxes/, 'Responsibility'],
  ['authority-terms', /target was missed/, 'Accountability'],
  ['authority-terms', /approve loans/, 'Authority'],
  ['delegation-step', /choose the vendor yourself/, 'Granting authority'],
  ['principle-broken', /typist/, 'Unity of command'],
  ['principle-broken', /leaving out the works manager/, 'Scalar chain (unbroken line of authority)'],
  ['principle-broken', /60 clerks/, 'Span of management'],
  ['staff-kind', /private secretary/, 'Personal staff'],
  ['staff-kind', /commands 80 workers/, 'Line manager, not staff'],
  ['functional-foreman', /quarrels/, 'Shop disciplinarian'],
  ['functional-foreman', /oiled/, 'Repair boss'],
  ['functional-foreman', /first to the lathe/, 'Route clerk'],
  ['committee-kind', /study one fire/, 'First: standing; Second: ad hoc'],
  ['delegation-barrier', /twelve hours a day/, 'Subordinate is already overloaded'],
  ['spread-of-authority', /ten cities/, 'Dispersion of locations only'],
  ['spread-of-authority', /colour of envelopes/, 'Centralisation'],
  ['delegation-or-decentralisation', /necessary for a manager/, 'Delegation: necessary; Decentralisation: optional'],
  ['delegation-case', /₹ 4,000/, 'Authority level principle'],
];

const byName = (name: string) => {
  const t = templates.find((x) => x.id === `M03.${name}`);
  if (!t) throw new Error(`no template ${name}`);
  return t;
};
const build = (t: Template, seed: number) => buildQuestion(t, seed).question as McqQuestion;
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const wrongTexts = (q: McqQuestion) => q.options.filter((o) => o.id !== q.answer).map((o) => o.text);

describe('M03 generators', () => {
  it('meets the Foundation minimums and covers every concept twice', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    for (const t of templates) expect([t.kind, t.topicId, t.marks], t.id).toEqual(['mcq', 'M03', 1]);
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

  it('managers needed, worked again level by level', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build(byName('span-managers'), seed);
      const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d]/g, ''));
      const [workers, span] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1])) as [number, number];
      let people = workers;
      let above = 0;
      let levels = 0;
      while (people > 1) {
        people = Math.ceil(people / span);
        above += people;
        levels++;
      }
      expect(levels, `seed ${seed}`).toBe(3);
      expect(num(answerText(q)), `seed ${seed}`).toBe(above);
    }
  });

  it('Graicunas counts, found again by listing the relationships', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build(byName('graicunas-count'), seed);
      const n = Number(/has (\d+) direct/.exec(q.prompt.text)?.[1]);
      let cross = 0;
      let group = 0;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) cross++;
      // each group of two or more people counts once for every member who may lead it
      for (let set = 1; set < 2 ** n; set++) {
        const size = [...set.toString(2)].filter((x) => x === '1').length;
        if (size > 1) group += size;
      }
      const want = q.prompt.text.includes('total number') ? n + cross + group : q.prompt.text.includes('cross') ? cross : group;
      expect(Number(answerText(q).replace(/,/g, '')), `seed ${seed}`).toBe(want);
    }
  });
});
