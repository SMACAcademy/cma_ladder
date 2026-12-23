import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L23';
import { bankFaults, type Scene } from '@/generators/L/L21.kit';
import { SCENES } from '@/generators/L/L23.scenes';
import { FRAME, STATEMENTS } from '@/generators/L/L23.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const TOPIC = 'L23';
const CONCEPTS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];

/** The answer to every scene, written from the law and apart from the banks. */
const KEYS: Record<string, Record<string, string>> = {
  KINDS: { app: 'Click-wrap', tick: 'Click-wrap', otp: 'Click-wrap', footer: 'Browse-wrap', banner: 'Browse-wrap', box: 'Shrink-wrap', device: 'Shrink-wrap', mail: 'emails', bargain: 'emails' },
  BINDING: { mail: 'A valid contract', minor: 'No contract', cart: 'No contract', unlawful: 'Void', 'offer-lapse': 'No contract', will: 'Not a valid will', nosign: 'A valid contract', hidden: 'ordinarily bind' },
  MESSAGES: { robot: 'attributed to {co}', clerk: 'attributed to {p}', thief: 'does not attribute', 'auto-ack': 'not yet accepted', conduct: 'is acknowledged by', condition: 'never sent', notice: 'first give notice', form: 'not acknowledged' },
  KEYS5: { make: 'private key', check: '{p}’s public key', changed: 'check fails', who: 'Certifying Authority', controller: 'Controller', aadhaar: 'recognised', scan: 'It is not', lost: 'tell the Certifying Authority' },
  DOCS: { will: 'No,', trust: 'No,', poa: 'No,', 'friend-note': 'No,', 'bank-note': 'Yes,', cheque: 'Yes,', land: 'Yes,', goods: 'Yes,', nda: 'Yes,' },
};

/** Statements that are wrong in law, by their point. Every other statement is right. */
const WRONG: Record<string, string[]> = {
  VALID: ['repeated on paper', 'aged 15', 'unless both parties sign', 'can never be satisfied', 'unlawful object becomes'],
  WRAPS: ['never be an acceptance', 'no reasonable notice', 'negotiate line by line', 'in the online cart', 'without the buyer’s consent'],
  SENDER: ['can never be treated', 'stole a password', 'has no effect unless', 'cancels the message at once', 'whose network'],
  CLOCK: ['own drafts', 'only when it is read', 'is never received', 'travelling', 'can never agree'],
  SIGNS: ['is the wider term', 'made with the public key', 'photograph', 'without a licence', 'freely give', 'even against clear proof'],
  EXCLUDED: ['signs it with a digital', 'can never exist', 'two friends', 'needs no registration', 'supply of goods'],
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

describe(`${TOPIC} facts worked again from the print`, () => {
  const rowsOf = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(String));
  const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const minutes = (s: string) => {
    const m = /^(\w+), (\d+)\.(\d\d) ([ap])\.m\.$/.exec(s);
    if (m === null) throw new Error(s);
    return WEEK.indexOf(m[1] ?? '') * 1440 + (Number(m[2]) % 12) * 60 + (m[4] === 'p' ? 720 : 0) + Number(m[3]);
  };

  it('prints logs in the order of time', () => {
    for (const id of ['mcq-receipt-time', 'mcq-dispatch-time']) {
      for (const seed of SEEDS) {
        const t = rowsOf(build(id, seed)).map((r) => minutes(r[1] ?? ''));
        expect(t).toEqual([...t].sort((a, b) => a - b));
        expect(new Set(t).size).toBe(4);
      }
    }
  });

  it('reads receipt from entry, or from opening when the wrong inbox was used', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build('mcq-receipt-time', seed);
      const wrongInbox = q.prompt.text.includes('another inbox');
      const event = wrongInbox ? /opens the message/ : /^Message enters/;
      seen.add(q.prompt.text.includes('had not named') ? 'none' : wrongInbox ? 'other' : 'named');
      expect(answerOf(q)).toBe(rowsOf(q).find((r) => event.test(r[0] ?? ''))?.[1]);
    }
    expect(seen.size).toBe(3);
  });

  it('reads dispatch from the moment the message leaves', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-dispatch-time', seed);
      expect(answerOf(q)).toBe(rowsOf(q).find((r) => (r[0] ?? '').includes('leaves the sender'))?.[1]);
    }
  });

  it('places a message at the principal office, or at home when there is no office', () => {
    for (const seed of SEEDS) {
      const q = build('mcq-place-of-record', seed);
      const who = /by ([^?]+)\?$/.exec(q.prompt.text)?.[1] ?? '';
      const facts = Object.fromEntries(rowsOf(q));
      const place = q.prompt.text.includes('has no place of business') ? facts[`${who} usually lives in`] : facts[`Principal office of ${who}`];
      expect(place, q.prompt.text).toBeDefined();
      expect(answerOf(q)).toBe(place);
    }
  });
});
