import { describe, expect, it } from 'vitest';
import { FACTS } from '@/content/facts';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L25';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { SCENES } from '@/generators/L/L25.scenes';
import { FRAME, STATEMENTS, VALIDITY_MONTHS } from '@/generators/L/L25.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L25';
const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  OFFENCES: { goods: 'Yes,', gift: 'No,', stop: 'Yes,', closed: 'Yes,', part: 'Yes,', bribe: 'No,', stale: 'No,', postdated: 'Yes,', bankerror: 'No,', note: 'No,', surety: 'Yes,' },
  DEFENCES: { belief: 'not a defence', intime: 'no offence', late: 'offence was complete', nothing: 'stands', rebut: 'rebutted', partpaid: 'No offence', blank: 'still applies', refused: 'served' },
  OFFICERS: { md: 'Both', sleeping: 'not liable', share: 'not liable', firm: 'both be liable', resigned: 'not liable', care: 'not liable', connive: 'can be liable', 'only-md': 'defective', sole: 'liable as the drawer' },
  COURTS: { police: 'written complaint', place: 'Kochi', counter: 'Surat', latecause: 'may accept', early: 'premature', settle: 'can end', rank: 'cannot try', friend: 'cannot act', hdc: '{r} can file' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  INGREDIENTS: ['birthday gift', 'covers the whole', 'as soon as the bank returns', 'bill of exchange', 'meant to cheat'],
  TIMES: ['date written on the cheque', 'notice was written', 'day after the notice is posted', 'can never accept', 'by telephone'],
  PENALTY: ['never to order imprisonment', 'twice the total debt', 'must order interim', 'is added to the fine', 'cannot order both'],
  PRESUME: ['must first prove', 'can never be displaced', 'honestly forgot', 'two months after', 'refuses to take'],
  COMPANY: ['Every director', 'has nothing to say', 'shareholders of a company', 'only its officers', 'resigned a year before'],
  COURT: ['bank that returned', 'no longer settle', 'police', 'convenient', 'gives up the right'],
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

const DAY = 86_400_000;
const at = (s: string | undefined) => Date.parse(`${s} UTC`);
/** Calendar months later, by the day of the month, with the last day as a cap. */
const months = (t: number, n: number) => {
  const d = new Date(t);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)).getUTCDate();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, Math.min(d.getUTCDate(), last));
};
const eventsOf = (q: McqQuestion) => Object.fromEntries((q.prompt.tables?.[0]?.rows ?? []).map((r) => [String(r[0]), at(String(r[1]))]));
const rupeesIn = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));

describe(`${TOPIC} figures worked again from the print`, () => {
  it('uses the period of validity in force', () => {
    expect(FACTS.chequeValidityMonths.entries.some((x) => x.value === VALIDITY_MONTHS)).toBe(true);
    expect(VALIDITY_MONTHS).toBe(3);
  });

  it('counts each last date from its own event', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('mcq-last-date', seed);
      const e = eventsOf(q);
      const got = at(answerOf(q));
      const t = q.prompt.text;
      const received = e['Notice received by the drawer'] ?? NaN;
      if (t.includes('can be presented')) expect(got).toBe(months(e['Date on the cheque'] ?? NaN, 3));
      else if (t.includes('written notice')) expect(got - (e['Payee told by the bank that the cheque was returned'] ?? NaN)).toBe(30 * DAY);
      else if (t.includes('drawer can pay')) expect(got - received).toBe(15 * DAY);
      else expect(got).toBe(months(received + 16 * DAY, 1));
      seen.add(t.slice(t.indexOf('What')));
    }
    expect(seen.size).toBe(4);
  });

  it('finds the one step out of time', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('mcq-which-step-failed', seed);
      const [cheque, presented, info, sent, received, filed] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => at(String(r[1]))) as [number, number, number, number, number, number];
      expect([cheque, presented, info, sent, received, filed]).toEqual([cheque, presented, info, sent, received, filed].sort((a, b) => a - b));
      const faults = [
        presented > months(cheque, 3) ? 'The cheque was presented too late' : '',
        sent - info > 30 * DAY ? 'The notice was sent too late' : '',
        filed - received <= 15 * DAY ? 'The complaint was filed too early' : '',
        filed > months(received + 16 * DAY, 1) ? 'The complaint was filed too late' : '',
      ].filter((x) => x !== '');
      expect(faults.length).toBeLessThanOrEqual(1);
      expect(answerOf(q)).toBe(faults[0] ?? 'Every step was taken in time');
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(5);
  });

  it('measures the limits by the cheque and not by the debt', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-limit-amount', seed);
      const [debt, cheque] = rupeesIn(q.prompt.text) as [number, number];
      expect(debt).toBeGreaterThan(cheque);
      expect(rupeesIn(answerOf(q))[0]).toBe(q.prompt.text.includes('highest fine') ? cheque * 2 : cheque * 0.2);
    }
  });

  it('works the award, the deposit and the total in whole rupees', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-award-sums', seed);
      const [cheque, award] = rupeesIn(q.prompt.text) as [number, number];
      const interim = Math.round(cheque * 0.2);
      const deposit = Math.round(award * 0.2);
      const t = q.prompt.text;
      expect(award).toBeLessThanOrEqual(cheque * 2);
      expect(rupeesIn(answerOf(q))[0]).toBe(t.includes('still payable') ? award - interim : t.includes('in all') ? interim + deposit : deposit);
    }
  });

  it('names the persons who answer under Section 141', () => {
    const liable = (facts: string) => /offers no defence|I was busy|agreed to the cheque|officer’s neglect/.test(facts);
    for (const seed of SEEDS) {
      const q = build('mcq-who-answers', seed);
      const want = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => liable(String(r[2]))).map((r) => String(r[0]));
      const a = answerOf(q);
      expect(a === 'All four' ? ['1', '2', '3', '4'] : (a.match(/\d/g) ?? [])).toEqual(want);
    }
  });
});
