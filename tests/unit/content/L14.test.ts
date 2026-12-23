import { describe, expect, it } from 'vitest';
import type { McqQuestion, NumericQuestion, Question, SetQuestion, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L14';
import { AUCTION_ENTRIES } from '@/generators/L/L14.auction';
import { LIEN_ENTRIES, UNPAID_ENTRIES, WHO_ASK, WHO_KEY, WHO_SCENARIOS } from '@/generators/L/L14.seller';
import { ACT, factsOf, fill, findScenario, optionText, pickVars, type McqScenario, type TfEntry } from '@/generators/L/L14.shared';
import { COMPARE_ENTRIES, STOP_ENTRIES } from '@/generators/L/L14.transit';
import { makeRng } from '@/generators/rng';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L14.mcq-unpaid-seller', 'mcq', 'easy', 'c1'],
  ['L14.tf-unpaid-seller', 'tf', 'easy', 'c1'],
  ['L14.tf-lien', 'tf', 'easy', 'c2'],
  ['L14.tf-stoppage', 'tf', 'medium', 'c3'],
  ['L14.tf-lien-stoppage', 'tf', 'easy', 'c3'],
  ['L14.tf-auction', 'tf', 'medium', 'c6'],
  ['L14.mcq-name-the-right', 'mcq', 'easy', 'c3'],
  ['L14.mcq-end-of-transit', 'mcq', 'easy', 'c3'],
  ['L14.mcq-auction', 'mcq', 'easy', 'c6'],
  ['L14.mcq-tender-amount', 'mcq', 'easy', 'c2'],
  ['L14.mcq-who-is-unpaid', 'mcq', 'medium', 'c1'],
  ['L14.mcq-lien-right', 'mcq', 'medium', 'c2'],
  ['L14.mcq-resale', 'mcq', 'medium', 'c4'],
  ['L14.mcq-remedy', 'mcq', 'medium', 'c5'],
  ['L14.mcq-resale-amount', 'mcq', 'medium', 'c4'],
  ['L14.mcq-stoppage', 'mcq', 'complex', 'c3'],
  ['L14.mcq-unpaid-three', 'mcq', 'complex', 'c1'],
  ['L14.mcq-lien-three', 'mcq', 'complex', 'c2'],
  ['L14.mcq-remedy-three', 'mcq', 'complex', 'c5'],
  ['L14.mcq-auction-three', 'mcq', 'complex', 'c6'],
];

function byId(id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}

function build<Q extends Question>(id: string, seed: number): Q {
  return buildQuestion(byId(id), seed).question as Q;
}

/** The same question with its answer changed in a way that still looks well formed. */
function tampered(q: Question): Question {
  switch (q.kind) {
    case 'numeric':
      return { ...q, answer: q.answer + 1000 };
    case 'tf':
      return { ...q, answer: !q.answer, errors: [] };
    case 'mcq':
      return { ...q, answer: q.options.find((o) => o.id !== q.answer)?.id ?? q.answer };
    case 'set':
      return { ...q, items: q.items.map((item, i) => (i === 0 ? (tampered(item) as typeof item) : item)) };
    case 'long':
      return { ...q, steps: [...q.steps].reverse() };
    default:
      return q;
  }
}

const answerOf = (q: McqQuestion) => optionText(q, q.answer);

describe('L14 unpaid seller and auction sale generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L14']);
    }
  });

  it('has enough templates at every difficulty', () => {
    for (const d of ['easy', 'medium', 'complex'] as const) expect(templates.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(4);
  });

  it('all L14 templates pass the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 120_000);

  it('every verify rejects a question whose answer has been tampered with', () => {
    for (const t of templates) {
      for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const q = buildQuestion(t, seed).question;
        expect(t.verify(q), `${t.id} seed ${seed}`).toBe(true);
        expect(t.verify(tampered(q)), `${t.id} seed ${seed}`).toBe(false);
      }
    }
  });

  it('scenarios vary across seeds', () => {
    for (const t of templates) {
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 40; seed++) prompts.add(buildQuestion(t, seed).question.prompt.text);
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(12);
    }
  });

  it('every numeric template marks its key mistake and gives its feedback', () => {
    for (const t of templates.filter((x) => x.kind === 'numeric')) {
      for (const seed of [3, 7, 11, 15]) {
        const q = buildQuestion(t, seed).question as NumericQuestion;
        const key = q.errors.find((e) => e.key === true);
        expect(key, t.id).toBeDefined();
        const r = mark(q, { kind: 'numeric', text: String(key?.value) });
        expect(r.correct, t.id).toBe(false);
        expect(r.feedback?.mistake, t.id).toBe(key?.mistake);
        expect(mark(q, { kind: 'numeric', text: String(q.answer) }).correct, t.id).toBe(true);
      }
    }
  });

  it('true/false templates give both verdicts, on 35% to 65% of 300 seeds', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const q = buildQuestion(t, seed).question as TfQuestion;
        if (q.answer) trues++;
        expect(q.errors.every((e) => e.value !== q.answer), t.id).toBe(true);
      }
      expect(trues / 300, t.id).toBeGreaterThanOrEqual(0.35);
      expect(trues / 300, t.id).toBeLessThanOrEqual(0.65);
    }
  });

  it('mcq templates show four distinct options and mark the key mistake', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (const seed of [3, 11, 19]) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
        const key = q.errors.find((e) => e.key === true);
        expect(mark(q, { kind: 'mcq', option: key?.value ?? 'a' }).feedback?.mistake, t.id).toBe(key?.mistake);
      }
    }
  });

  it('set items are markable with their own answers and add up to the set marks', () => {
    for (const t of templates.filter((x) => x.kind === 'set')) {
      for (const seed of [2, 5, 9]) {
        const q = buildQuestion(t, seed).question as SetQuestion;
        expect(q.items.reduce((s, i) => s + i.marks, 0), t.id).toBe(q.marks);
        for (const item of q.items) {
          const r =
            item.kind === 'mcq'
              ? mark(item, { kind: 'mcq', option: item.answer })
              : item.kind === 'numeric'
                ? mark(item, { kind: 'numeric', text: String(item.answer) })
                : item.kind === 'tf'
                  ? mark(item, { kind: 'tf', value: item.answer })
                  : null;
          expect(r?.correct, `${t.id} ${item.id}`).toBe(true);
        }
      }
    }
  });

  it('every question states the Act and cites sections only as "Section N(x)"', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 10; seed++) {
        const q = buildQuestion(t, seed).question;
        expect(q.conventions, t.id).toContain(ACT);
        for (const s of visibleStrings(q)) {
          expect(s, t.id).not.toMatch(/\b[Ss]ec\.|\bs\.\s?\d|\bss\.\s?\d|§/);
          expect(s, t.id).not.toMatch(/Sections? \d+[A-Z]?\s?\(\w+\)\s?\(/);
          expect(s, t.id).not.toMatch(/ v\. | vs\.? |study material|textbook|publisher|the book\b|\{\w+\}/i);
        }
      }
    }
  });

  it('every bank statement is filled without a leftover and every scenario reads back to itself alone', () => {
    const v = pickVars(makeRng('l14'));
    const banks: McqScenario[][] = [WHO_SCENARIOS];
    for (const bank of banks) {
      for (const s of bank) {
        expect(findScenario(bank, fill(s.text, v))?.s.id, s.id).toBe(s.id);
        expect(s.wrong, s.id).toHaveLength(3);
        expect(s.wrong.filter((e) => e.key === true), s.id).toHaveLength(1);
      }
    }
    const tfBanks: TfEntry[][] = [UNPAID_ENTRIES, LIEN_ENTRIES, STOP_ENTRIES, COMPARE_ENTRIES, AUCTION_ENTRIES];
    for (const bank of tfBanks) {
      expect(bank.filter((e) => e.answer).length).toBeGreaterThanOrEqual(3);
      expect(bank.filter((e) => !e.answer).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('L14 hand-worked checks', () => {
  /** Reads a printed question back to its scenario id over many seeds and checks the answer matches an expected phrase. */
  function sweep(id: string, ask: string, bank: McqScenario[], key: Record<string, string>, expected: Record<string, RegExp>) {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 150; seed++) {
      const q = build<McqQuestion>(id, seed);
      const facts = factsOf(q.prompt.text, ask);
      const hit = facts === undefined ? undefined : findScenario(bank, facts);
      expect(hit, q.prompt.text).toBeDefined();
      if (!hit) continue;
      seen.add(hit.s.id);
      expect(answerOf(q), hit.s.id).toBe(fill(key[hit.s.id] ?? '', hit.v));
      expect(answerOf(q), hit.s.id).toMatch(expected[hit.s.id] ?? /^$/);
    }
    expect([...seen].sort()).toEqual(Object.keys(expected).sort());
  }

  it('the unpaid seller turns on the whole price, tender and the kind of payment', () => {
    sweep('L14.mcq-unpaid-seller', WHO_ASK, WHO_SCENARIOS, WHO_KEY, {
      part: /whole price has not been paid/,
      cheque: /dishonoured/,
      tender: /^No one/,
      agent: /position of a seller/,
      absolute: /^No one/,
    });
  });
});
