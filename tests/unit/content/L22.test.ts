import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L22';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { ARTICLE_PAIRS, SCENES } from '@/generators/L/L22.scenes';
import { FRAME, STATEMENTS } from '@/generators/L/L22.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L22';
const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  POWERS: { water: 'Original', union: 'Original', 'civil-appeal': 'Appellate', 'hc-appeal': 'Appellate', mandamus: 'Writ', habeas: 'Writ', opinion: 'Advisory', inspect: 'superintendence', defy: 'contempt', undertaking: 'contempt', again: 'review' },
  ARTICLES: { 'sc-writ': 'Article 32', 'hc-writ': 'Article 226', watch: 'Article 227', 'sc-contempt': 'Article 129', 'hc-contempt': 'Article 215', dispute: 'Article 131', review: 'Article 137', binding: 'Article 141', opinion: 'Article 143', leave: 'Article 136' },
  FORUMS: { oppression: 'National Company Law', cirp: 'National Company Law', tax: 'Income Tax', bank: 'Debts Recovery', phone: 'Consumer', river: 'Green', promotion: 'Central Administrative', sebi: 'Securities Appellate', insurance: 'Consumer', merger: 'National Company Law' },
  METHODS: { clause: 'Arbitration', panel: 'Arbitration', talk: 'Mediation', 'court-med': 'Mediation', propose: 'Conciliation', invite: 'Conciliation', people: 'Lok Adalat', bill: 'Lok Adalat', suit: 'civil suit' },
  OUTCOMES: { 'clause-suit': 'to arbitration', 'wrong-award': 'request fails', 'no-notice': 'set the award aside', even: 'not allowed', 'walk-out': 'may leave', admission: 'cannot', 'lok-appeal': 'No appeal', commercial: 'turned away' },
  RULINGS: { 'sc-binds': 'must follow', 'other-hc': 'not bound', 'own-hc': 'is bound', obiter: 'obiter', distinguish: 'distinguish', overrule: 'overruled', reverse: 'reversed', amend: 'amended Act' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  TOP: ['two States', 'Only the Supreme Court', 'hear every appeal', 'follow the earlier decisions of a High Court', 'serves no other State', 'carries no punishment', 'heard by a court higher'],
  CIVIL: ['any suit in the High Court', 'always sue in the city', 'both parties agree', 'same suit again', 'police'],
  CRIMINAL: ['only in large cities', 'for life', 'five years', 'defines offences', 'fixes the punishment'],
  ADR: ['tried afresh', 'decides who is right', 'whatever settlement', 'two or four', 'murder'],
  LOK: ['appeal to the District Judge', 'impose', 'be compounded', 'has to send', 'advocate'],
  PRECEDENT: ['never depart', 'in passing', 'one State binds', 'cannot change', 'binding precedent for all'],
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
  const ABOUT: Record<string, RegExp> = { 32: /Writs of the Supreme/, 129: /Contempt of the Supreme/, 131: /Disputes/, 136: /leave/, 137: /Review/, 141: /binds/, 143: /President/, 215: /Contempt of a High/, 226: /Writs of a High/, 227: /Supervision/ };
  it('pairs each Article with its subject', () => {
    expect(ARTICLE_PAIRS.map((p) => p.a)).toEqual(Object.keys(ABOUT).map((n) => `Article ${n}`));
    for (const p of ARTICLE_PAIRS) {
      const fits = Object.entries(ABOUT).filter(([, rx]) => rx.test(p.b)).map(([n]) => `Article ${n}`);
      expect(fits, p.b).toEqual([p.a]);
    }
  });
});

// ---------------------------------------------------------------- answers recomputed from the printed question

describe(`${TOPIC} facts worked again from the print`, () => {
  it('places a suit by the land, or by the defendant and the cause of action', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-place-of-suit', seed);
      const facts = Object.fromEntries((q.prompt.tables?.[0]?.rows ?? []).map((r) => [String(r[0]), String(r[1])]));
      const sued = /from ([A-Z]\w+ \w+)[ .]|to ([A-Z]\w+ \w+) and wants|^([A-Z]\w+ \w+) carelessly/.exec(q.prompt.text)?.slice(1).find((x) => x !== undefined);
      const spot = Object.entries(facts).find(([k]) => !/ lives in$/.test(k))?.[1];
      const home = facts[`${sued} lives in`];
      expect(home, q.prompt.text).toBeDefined();
      expect(answerOf(q)).toBe(/plot of land/.test(q.prompt.text) ? `${spot} only` : `${home} or ${spot}`);
    }
  });

  it('finds the lowest court for a term', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-lowest-criminal-court', seed);
      const said = /Imprisonment for (.+) is thought/.exec(q.prompt.text)?.[1] ?? '';
      const years = Number(/(\d+) year/.exec(said)?.[1] ?? 0) + Number(/(\d+) month/.exec(said)?.[1] ?? 0) / 12;
      expect(years).toBeGreaterThan(0);
      const court = years <= 1 ? 'Judicial Magistrate of the second class' : years <= 3 ? 'Judicial Magistrate of the first class' : years <= 7 ? 'Chief Judicial Magistrate' : 'Court of Session';
      expect(answerOf(q)).toBe(court);
    }
  });

  it('goes one step up from the last forum', () => {
    const next: Record<string, [string, string?]> = {
      'Civil Judge': ['District Judge', 'High Court'],
      'District Consumer Commission': ['State Consumer Commission', 'National Consumer Commission'],
      'National Company Law Tribunal': ['National Company Law Appellate Tribunal', 'Supreme Court'],
      SEBI: ['Securities Appellate Tribunal', 'Supreme Court'],
      'Income Tax Appellate Tribunal': ['High Court', 'Supreme Court'],
    };
    for (const seed of SEEDS) {
      const q = build('mcq-appeal-path', seed);
      const from = Object.keys(next).find((k) => q.prompt.text.includes(k)) ?? '';
      expect(answerOf(q)).toBe(next[from]?.[q.prompt.text.includes('lost there too') ? 1 : 0]);
    }
  });
});
