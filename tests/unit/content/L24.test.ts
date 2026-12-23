import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L24';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { SCENES } from '@/generators/L/L24.scenes';
import { FRAME, STATEMENTS } from '@/generators/L/L24.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L24';
const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  FACES: { lines: 'General', co: 'General', 'bank-lines': 'Special', 'bank-only': 'Special', ap: 'Account payee', ap2: 'Account payee', nn: '“Not negotiable”', 'nn-alone': 'open cheque', plain: 'open cheque', sign: 'open cheque' },
  TITLES: { 'stolen-nn': '{p} is still', 'stolen-plain': '{q} has a good title', 'good-nn': '{q} gets a good title', 'fraud-nn': 'same defect', 'words-alone': 'may pay cash', 'chain-nn': 'no title', 'pay-nn': 'pays it', 'gift-lost': '{r} must answer' },
  PAYEES: { friend: 'refuse', own: 'may collect', cash: 'refuses', 'wrong-credit': 'liable', section: 'There is none', choose: 'account payee', named: 'Only {co} Bank', rent: 'may collect' },
  COUNTER: { 'cash-crossed': 'make good', 'to-bank': 'protected', erased: 'not liable', 'two-banks': 'refuses', agent: 'may pay {co2}', 'wrong-bank': 'should not pay', forged: 'cannot charge', 'payee-counter': 'refuses' },
  COLLECTOR: { 'all-three': 'Protected', open: 'does not help', stranger: 'does not help', newacc: 'Not protected', company: 'Not protected', early: 'remains', draft: 'Protected', 'other-special': 'Not protected' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  GENERAL: ['have no effect unless', 'proof of identity', 'invalid until', 'no longer be transferred', 'promissory notes'],
  SPECIAL: ['has no effect unless', 'any other bank', 'first to present', 'father', 'bank on which the cheque is drawn'],
  NOTNEG: ['becomes its owner', 'cannot be given', 'alone, without lines', 'not to pay the cheque', 'Only the payee’s bank'],
  PAYEE: ['Section 124 defines', 'phone request', 'insist on cash', 'same as an open cheque', 'must name the bank'],
  WHO: ['Only the drawer', 'back to a general one', 'rub out', 'a bank of its choice', 'permission'],
  PAYING: ['must pay again', 'looked honest', 'took every care is still liable', 'on the telephone', 'may ignore a crossing'],
  COLLECT: ['good faith alone', 'stranger with no account', 'without checking who', 'on which the cheque is drawn', 'has no duty to look'],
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

// ---------------------------------------------------------------- answers recomputed from the printed question

/** '1 and 3 only' and the like, read as numbers. */
const readSet = (s: string) => (s === 'All four' ? [1, 2, 3, 4] : s === 'None of the four' ? [] : [...s.matchAll(/\d/g)].map((m) => Number(m[0])));

describe(`${TOPIC} tables worked again from the print`, () => {
  /** Section 125, read from the words of the table: what strength has the crossing, and does the step raise it? */
  const stepOk = (now: string, next: string) => {
    if (next.startsWith('A Bank crosses')) return now === 'Crossed specially to A Bank' && next.includes('agent for collection');
    if (/rubs out|strikes out|replaces/.test(next)) return false;
    if (next.includes('adds “not negotiable”')) return now !== 'Not crossed';
    return !now.startsWith('Crossed specially');
  };
  /** Sections 126 and 127, read from the words of the table. */
  const payOk = (crossing: string, by: string) => {
    if (crossing.startsWith('Not crossed')) return true;
    if (by.includes('cash')) return false;
    const banks = [...crossing.matchAll(/[ABC] Bank/g)].map((m) => m[0]);
    if (banks.length === 0) return / Bank/.test(by);
    if (crossing.includes('neither being an agent')) return false;
    return by.startsWith(banks[banks.length - 1] ?? '');
  };

  it.each([['mcq-steps-allowed', stepOk], ['mcq-may-be-paid', payOk]] as const)('%s names exactly the cheques that pass', (id, ok) => {
    for (const seed of SEEDS) {
      const q = build(id, seed);
      const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(String));
      const pass = rows.filter((r) => ok(r[1] ?? '', r[2] ?? '')).map((r) => Number(r[0]));
      expect(rows).toHaveLength(4);
      expect(readSet(answerOf(q)), JSON.stringify(rows)).toEqual(pass);
    }
  });

  it('finds the owner by walking down the chain', () => {
    const kinds = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('mcq-who-owns', seed);
      const t = q.prompt.text;
      const nn = t.includes('“not negotiable”');
      let owner = /bearer cheque to (\w+ \w+)/.exec(t)?.[1] ?? '';
      let holder = owner;
      for (const s of t.split('. ').slice(1)) {
        const to = /passes it to (\w+ \w+)/.exec(s)?.[1];
        if (to === undefined) continue;
        const good = holder === owner && !s.startsWith('A thief');
        if (good || !nn) owner = to;
        holder = to;
      }
      kinds.add(`${nn} ${t.includes('thief')}`);
      expect(answerOf(q), t).toBe(owner);
    }
    expect(kinds.size).toBe(4);
  });
});
