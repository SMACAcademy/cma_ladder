import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L21';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { ARTICLE_PAIRS, SCENES } from '@/generators/L/L21.scenes';
import { FRAME, STATEMENTS } from '@/generators/L/L21.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L21';
const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  LISTS: { defence: 'Union List', currency: 'Union List', banking: 'Union List', police: 'State List', agriculture: 'State List', town: 'State List', contract: 'Concurrent', insolvency: 'Concurrent', education: 'Concurrent', new: 'residuary' },
  ARTICLES: { bill: 'Article 107', president: 'Article 123', governor: 'Article 213', area: 'Article 245', lists: 'Article 246', clash: 'Article 254', amend: 'Article 368', parliament: 'Article 79', 'state-house': 'Article 168', services: 'Article 312', rights: 'Article 13' },
  KINDS: { act: 'An Act', 'state-act': 'An Act', ordinance: 'An ordinance', governor: 'An ordinance', rules: 'Rules', 'state-rules': 'Rules', regulations: 'Regulations', council: 'Regulations', byelaw: 'Bye-laws', notification: 'commencement' },
  PIECES: { short: 'short title', preamble: 'preamble', def: 'definition', proviso: 'proviso', proviso2: 'proviso', expl: 'Explanation', ill: 'illustration', sch: 'Schedule', non: 'non obstante', sch2: 'Schedule' },
  FATES: { returned: 'must now give assent', money: 'taken as passed', 'money-changes': 'without the two', 'start-other': 'either House', reject: 'joint sitting', amend: 'fails', basic: 'can be struck down', assented: 'not yet in force', default: '9 March' },
  VALID: { beyond: 'fails', conflict: '60 days', subdelegate: 'delegate cannot delegate', laying: 'ceases', retro: 'cannot apply', draft: 'struck down', constitution: 'Constitution', fee: 'stand' },
  WORDS: { notwithstanding: 'Section 12 prevails', subject: 'Section 8 prevails', means: 'No', includes: 'Yes', prescribed: 'rules', deemed: 'after five days', may: 'duty', and: 'No rebate' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  SOURCES: ['normally applies to the whole of India', 'belongs to the States', 'always prevails within that State', 'lapsed when', 'Courts enact'],
  FEDERAL: ['abolish the State List', 'unitary system', 'must have a Legislative Council', 'called Panchayats', 'State Legislature can create'],
  BILLS: ['Only a Minister', 'as soon as the second House', 'is introduced and its title', 'any number of times', 'is in force from the day of assent'],
  SPECIAL: ['can reject a Money Bill', 'Finance Minister', 'amend the Constitution is settled', 'until a court sets it aside', 'while both Houses', 'can never be struck down'],
  DELEGATED: ['gave no power', 'basic policy', 'Bye-laws of a municipality are primary', 'circular can take away', 'needs no power'],
  LIMITS: ['later in date', 'no longer check', 'from a date before', 'cannot examine', 'new tax'],
  PARTS: ['override the clear words', 'no legal force', 'every section of the Act', 'covers nothing else', 'cut down the clear words'],
};

// ---------------------------------------------------------------- checks common to L21 to L25

const byId = (id: string): Template => {
  const t = templates.find((x) => x.id === `${TOPIC}.${id}`);
  if (!t) throw new Error(`no template ${id}`);
  return t;
};
const build = <Q extends Question = McqQuestion>(id: string, seed: number) => buildQuestion(byId(id), seed).question as Q;
const answerOf = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const SEEDS = Array.from({ length: 120 }, (_, i) => i + 1);

describe(`${TOPIC} generators`, () => {
  it('has enough templates of each kind and difficulty, and two or more for each concept', () => {
    const mcq = templates.filter((t) => t.kind === 'mcq');
    for (const d of ['easy', 'medium', 'complex']) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const c of CONCEPTS) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    for (const t of templates) expect([t.topicId, t.id.startsWith(`${TOPIC}.`), CONCEPTS.includes(t.conceptId)]).toEqual([TOPIC, true, true]);
  });

  it('passes the harness over 300 seeds', () => {
    expect(runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: loadDenylist() }).issues.slice(0, 10)).toEqual([]);
  });

  it('keeps sound banks', () => {
    expect(bankFaults(STATEMENTS, SCENES)).toEqual([]);
  });

  it('keys every scene to the answer the law gives', () => {
    expect(Object.keys(SCENES)).toEqual(Object.keys(KEYS));
    for (const [name, bank] of Object.entries(SCENES)) {
      expect(bank.map((s: Scene) => s.id).sort(), name).toEqual(Object.keys(KEYS[name] ?? {}).sort());
      for (const s of bank) expect(s.answer, `${name}.${s.id}`).toContain(KEYS[name]?.[s.id]);
    }
  });

  it('keys every statement to its verdict in law', () => {
    expect(Object.keys(STATEMENTS)).toEqual(Object.keys(WRONG));
    for (const [name, bank] of Object.entries(STATEMENTS)) {
      const marks = WRONG[name] ?? [];
      for (const s of bank) expect(s.ok, s.text).toBe(!marks.some((m) => s.text.includes(m)));
      expect(bank.filter((s) => !s.ok).length, name).toBe(marks.length);
    }
  });

  it('rejects a changed answer', () => {
    for (const t of templates) {
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        const q = buildQuestion(t, seed).question as McqQuestion | TfQuestion;
        const bad = q.kind === 'tf' ? { ...q, answer: !q.answer } : { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
        expect([t.verify(q), t.verify(bad as Question)], `${t.id} ${seed}`).toEqual([true, false]);
      }
    }
  });

  it('marks each answer right and each slip with its own mistake', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const q = buildQuestion(t, 7).question as McqQuestion;
      expect(mark(q, { kind: 'mcq', option: q.answer }).correct, t.id).toBe(true);
      for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, t.id).toBe(e.mistake);
    }
  });

  it('builds many different questions, names its frame first and cites no source', () => {
    for (const t of templates) {
      const seen = new Set<string>();
      for (const seed of SEEDS.slice(0, 40)) {
        const q = buildQuestion(t, seed).question;
        seen.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? '') + (q.kind === 'mcq' ? q.options.map((o) => o.text).sort().join() : ''));
        expect(q.conventions[0], t.id).toBe(FRAME);
        for (const s of visibleStrings(q)) expect(s).not.toMatch(/study material|textbook|publisher|the book|\bv\.\s|\bvs\.?\s|\bs\.\s?\d|\bsec\.\s?\d/i);
      }
      expect(seen.size, t.id).toBeGreaterThanOrEqual(8);
    }
  });

  it('does not give the answer away by its length', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      let longest = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        if (q.options.every((o) => o.id === q.answer || o.text.length < answerOf(q).length)) longest++;
      }
      expect(longest / 200, t.id).toBeLessThanOrEqual(0.6);
    }
  });
});

describe(`${TOPIC} Articles by number`, () => {
  /** What each Article is about, in words of our own from the Constitution as it stands. */
  const ABOUT: Record<string, RegExp> = { 13: /void/, 79: /up Parliament/, 107: /Bills/, 123: /President/, 168: /State Legislature/, 213: /Governor/, 245: /area/, 246: /lists/, 254: /Conflict/, 312: /Services/, 368: /Amendment/ };
  it('pairs each Article with its subject', () => {
    expect(ARTICLE_PAIRS.map((p) => p.a)).toEqual(Object.keys(ABOUT).map((n) => `Article ${n}`));
    for (const p of ARTICLE_PAIRS) {
      const fits = Object.entries(ABOUT).filter(([, rx]) => rx.test(p.b)).map(([n]) => `Article ${n}`);
      expect(fits, p.b).toEqual([p.a]);
    }
  });
});

// ---------------------------------------------------------------- answers recomputed from the printed question

const money = (s: string) => Number(s.replace(/[^\d]/g, ''));

describe(`${TOPIC} figures worked again from the print`, () => {
  it('charges the fee on the counted space', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-read-fee', seed);
      const [, rate, limit] = (/fee of ₹ (\d+)[\s\S]*not more than (\d+) tonnes/.exec(q.prompt.text) ?? []).map(Number);
      const [total, staff] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1])) as [number, number];
      const own = total - staff;
      expect(money(answerOf(q))).toBe(own <= (limit ?? 0) ? (own * (rate ?? 0)) / 2 : own * (rate ?? 0));
    }
  });

  it('stops the daily penalty at its ceiling', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-read-penalty', seed);
      const [first, daily, cap] = [...q.prompt.text.matchAll(/₹ [\d,]+/g)].map((m) => money(m[0])) as [number, number, number];
      const days = Number(/default for (\d+) days/.exec(q.prompt.text)?.[1]);
      expect(money(answerOf(q))).toBe(Math.min(first + daily * (days - 1), cap));
    }
  });

  it('ends an ordinance 42 days after the later reassembly', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-ordinance-end', seed);
      const dates = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Date.parse(`${r[1]} UTC`));
      expect(Date.parse(`${answerOf(q)} UTC`) - Math.max(dates[1] ?? 0, dates[2] ?? 0)).toBe(42 * 86_400_000);
      expect(dates[0]).toBeLessThan(Math.min(dates[1] ?? 0, dates[2] ?? 0));
    }
  });

  it('meets both tests of a special majority, and not with one vote fewer', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-special-majority', seed);
      const [total, voting] = (/membership of (\d+)\.[\s\S]*?(\d+) members/.exec(q.prompt.text) ?? []).slice(1).map(Number) as [number, number];
      const passes = (v: number) => v > total / 2 && v * 3 >= voting * 2;
      const votes = Number(answerOf(q));
      expect([passes(votes), passes(votes - 1), votes <= voting]).toEqual([true, false, true]);
    }
  });
});
