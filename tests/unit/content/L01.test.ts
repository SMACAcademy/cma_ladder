import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L01';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { BODY_PAIRS, COURT_PAIRS, LANDMARKS, SCENES } from '@/generators/L/L01.scenes';
import { FRAME, STATEMENTS } from '@/generators/L/L01.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L01';
const CONCEPTS = ['c1', 'c5', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  SOURCE_SCENES: { act: 'An Act', state: 'An Act', rules: 'Delegated', byelaw: 'Delegated', ruling: 'precedent', meaning: 'precedent', market: 'Custom', right: 'Constitution', speech: 'Constitution' },
  BRANCH_SCENES: { theft: 'Criminal', forge: 'Criminal', supply: 'contract', repair: 'contract', equal: 'Constitutional', powers: 'Constitutional', marriage: 'Personal', estate: 'Personal' },
  VALID_SCENES: { weigh: 'Yes', path: 'Yes', wages: 'conflicts with an Act', age: 'conflicts with an Act', gift: 'not certain', water: 'not certain', app: 'not long established', sweets: 'not felt to be binding' },
  MINISTRY_SCENES: { budget: 'Finance', tax: 'Finance', stake: 'Finance', register: 'Corporate', llp: 'Corporate', return: 'Corporate', draft: 'Law', advice: 'Law', aid: 'Law' },
  MARKET_SCENES: { broker: 'SEBI', fund: 'SEBI', insider: 'SEBI', issue: 'SEBI', licence: 'Reserve', nbfc: 'Reserve', repo: 'Reserve', abroad: 'Reserve' },
  SECTOR_SCENES: { motor: 'IRDAI', claim: 'IRDAI', agent: 'IRDAI', nps: 'PFRDA', manager: 'PFRDA', refinance: 'Housing', promote: 'Housing', ethics: 'AMFI' },
  NEAR_SCENES: { 'listed-nbfc': 'Reserve', 'listed-return': 'Corporate', 'bank-fund': 'SEBI', 'bank-policy': 'IRDAI', bill: 'Law', 'home-lender': 'Reserve', 'insurer-shares': 'SEBI', 'pension-insurer': 'PFRDA' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  SOURCES: ['good manners', 'above the Constitution', 'under British rule ended', 'Only Acts', 'by passing Acts', 'matter of criminal law'],
  CUSTOMS: ['prevails over an Act', 'may be vague', 'out of kindness', 'all over India', 'makes for the household', 'No part of personal law', 'it does not matter'],
  EARLY: ['wholly apart', 'One written code', 'Vedas are Smritis', 'above the king', 'The Mufti gave', 'a single court'],
  MODERN: ['first set up by the Constitution', '1772 set up the High Courts', 'no High Court before', 'set up by the Government of India Act', 'still go to the Privy', 'adopted on 26 January', 'have always been'],
  MINISTRIES: ['Bank of India prepares', 'collected by the Ministry of Corporate', 'decides disputes', 'registered by SEBI', 'issues bank notes'],
  MARKET: ['savings accounts', 'licensed by the Reserve', 'sets the policy repo', 'has no say', 'after Independence'],
  SECTORS: ['registered by the Reserve', 'regulated by the IRDAI', 'statutory regulator of mutual', 'from SEBI', 'covers only'],
};

// ---------------------------------------------------------------- checks common to L01 and L21 to L25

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

describe(`${TOPIC} facts worked again from the print`, () => {
  /** Dates and meanings written apart from the banks. */
  const YEARS: [RegExp, string][] = [[/Mayor/, '1726'], [/Hastings/, '1772'], [/High Courts Act/, '1861'], [/Contract Act/, '1872'], [/Sale of Goods/, '1930'], [/Federal Court/, '1937'], [/Supreme Court/, '1950']];
  const MEANINGS: Record<string, RegExp> = { Kula: /Family/, Shreni: /trade/, Gana: /village/, Adhikrita: /appointed by the king/, Nripa: /in person/, 'Qazi-ul-Quzat': /Chief judge/, Mufti: /explained/, 'Mir Adl': /carried out/, 'Qazi-e-Askar': /army/, 'Diwan-i-Mazalim': /officials/ };
  const FIELDS: Record<string, RegExp> = { SEBI: /Securities/, 'Reserve Bank of India': /Bank notes/, IRDAI: /Insurance/, PFRDA: /Pension/, 'National Housing Bank': /Refinance/, AMFI: /Association/, 'Ministry of Corporate Affairs': /Company law/, 'Ministry of Law and Justice': /Drafting/, 'Ministry of Finance': /Budget/ };
  const yearOf = (s: string) => YEARS.find(([re]) => re.test(s))?.[1] ?? '';

  it('dates every landmark and explains every name', () => {
    for (const x of LANDMARKS) expect(yearOf(x.a), x.a).toBe(x.b);
    for (const x of COURT_PAIRS) expect(x.b, x.a).toMatch(MEANINGS[x.a] ?? /^$/);
    for (const x of BODY_PAIRS) expect(x.b, x.a).toMatch(FIELDS[x.a] ?? /^$/);
  });

  it('matches and orders from the printed table alone', () => {
    for (const seed of SEEDS) {
      for (const [id, fits] of [['mcq-match-years', (a: string, b: string) => yearOf(a) === b], ['mcq-match-courts', (a: string, b: string) => MEANINGS[a]?.test(b) === true], ['mcq-match-body', (a: string, b: string) => FIELDS[a]?.test(b) === true]] as const) {
        const q = build(id, seed);
        const rows = q.prompt.tables?.[0]?.rows ?? [];
        expect(answerOf(q)).toBe(rows.map((r) => `${r[0]}-${rows.find((x) => fits(String(r[1]), String(x[3])))?.[2]}`).join(', '));
      }
      const o = build('mcq-landmark-order', seed);
      const lines = [...o.prompt.text.matchAll(/^([PQRS])\. (.+)$/gm)];
      expect(answerOf(o)).toBe(lines.sort((a, b) => Number(yearOf(a[2] ?? '')) - Number(yearOf(b[2] ?? ''))).map((m) => m[1]).join(', '));
    }
  });
});
