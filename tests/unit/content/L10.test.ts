import { describe, expect, it } from 'vitest';
import type { LongQuestion, McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L10';
import { ACT } from '@/generators/L/L10.shared';
import { TF_BANKS } from '@/generators/L/L10.statements';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L10.tf-basics', 'tf', 'easy', 'c1'],
  ['L10.tf-creation', 'tf', 'easy', 'c2'],
  ['L10.tf-principal', 'tf', 'medium', 'c7'],
  ['L10.tf-undisclosed', 'tf', 'medium', 'c8'],
  ['L10.mcq-agency-type', 'mcq', 'easy', 'c2'],
  ['L10.mcq-sub-or-substituted', 'mcq', 'easy', 'c4'],
  ['L10.mcq-delegate-liability', 'mcq', 'complex', 'c4'],
  ['L10.mcq-principal-bound', 'mcq', 'medium', 'c7'],
  ['L10.mcq-who-pays-seller', 'mcq', 'medium', 'c8'],
  ['L10.mcq-excess-amount', 'mcq', 'complex', 'c7'],
  ['L10.mcq-who-is-who', 'mcq', 'easy', 'c1'],
  ['L10.mcq-agency-right', 'mcq', 'easy', 'c1'],
  ['L10.mcq-ratify-right', 'mcq', 'easy', 'c3'],
  ['L10.mcq-capacity', 'mcq', 'medium', 'c1'],
  ['L10.mcq-emergency-estoppel', 'mcq', 'medium', 'c2'],
  ['L10.mcq-ratification', 'mcq', 'medium', 'c3'],
  ['L10.mcq-creation-three', 'mcq', 'complex', 'c2'],
  ['L10.mcq-principal-three', 'mcq', 'complex', 'c7'],
  ['L10.mcq-personal-three', 'mcq', 'complex', 'c8'],
];

const CASE_IDS = IDS.filter(([id]) => id.endsWith('-case')).map(([id]) => id);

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


describe('L10 agency generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L10']);
    }
  });

  it('all L10 templates pass the harness over 300 seeds', () => {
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
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        prompts.add(q.prompt.text + JSON.stringify(q.prompt.tables ?? []) + (q.kind === 'mcq' ? q.options.map((o) => o.text).sort().join() : ''));
      }
      expect(prompts.size, t.id).toBeGreaterThanOrEqual(8);
    }
  });

  it('every question states the Act, cites sections only as "Section N" and names no case or source', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 30; seed++) {
        const q = buildQuestion(t, seed).question;
        expect(q.conventions, t.id).toContain(ACT);
        if (q.kind === 'set') for (const item of q.items) expect(item.conventions, t.id).toContain(ACT);
        for (const s of visibleStrings(q)) {
          expect(s, t.id).not.toMatch(/\bs\.\s?\d|\bsec\.\s?\d|\bv\.\s|\bvs\.?\s|\bAIR\b|\bSCC\b|study material|the book\b|textbook|\bauthors?\b/i);
          expect(s, t.id).not.toMatch(/\b(he|she|him|his|her|hers)\b/i);
          expect(s, t.id).not.toMatch(/\.\.|\.,|\{|\}/);
        }
      }
    }
  });

  it('true/false banks are balanced and every statement is unique', () => {
    for (const bank of TF_BANKS) {
      const trues = bank.filter((s) => s.answer).length;
      expect(trues).toBeGreaterThanOrEqual(4);
      expect(bank.length - trues).toBeGreaterThanOrEqual(3);
      expect(new Set(bank.map((s) => s.text)).size).toBe(bank.length);
      expect(new Set(bank.map((s) => s.id)).size).toBe(bank.length);
    }
  });

  it('true/false verdicts come out about evenly', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      let trues = 0;
      for (let seed = 1; seed <= 100; seed++) if ((buildQuestion(t, seed).question as TfQuestion).answer) trues++;
      expect(trues, t.id).toBeGreaterThan(30);
      expect(trues, t.id).toBeLessThan(70);
    }
  });

  it('every mcq marks its own answer right and each wrong option wrong with its named slip', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      for (let seed = 1; seed <= 20; seed++) {
        const q = buildQuestion(t, seed).question as McqQuestion;
        expect(mark(q, { kind: 'mcq', option: q.answer }).correct, t.id).toBe(true);
        expect(q.errors.map((e) => e.value).sort(), t.id).toEqual(q.options.map((o) => o.id).filter((id) => id !== q.answer));
        for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).feedback?.mistake, t.id).toBe(e.mistake);
      }
    }
  });

  it('law-case long answers follow provision, facts applied, conclusion, variation, variation conclusion (2/2/1/1/1)', () => {
    for (const id of CASE_IDS) {
      for (let seed = 1; seed <= 20; seed++) {
        const q = build<LongQuestion>(id, seed);
        expect(q.marks).toBe(7);
        expect(q.steps.map((s) => [s.text.split(':')[0], s.marks])).toEqual([
          ['Provision', 2],
          ['Facts applied', 2],
          ['Conclusion', 1],
          ['Variation', 1],
          ['Variation conclusion', 1],
        ]);
        expect(q.steps[0]?.text).toMatch(/Section \d+/);
        expect(q.prompt.text).toMatch(/What would be your answer/);
        expect(q.explanation).toContain(' On the changed facts: ');
        expect(mark(q, { kind: 'long', tickedSteps: [0, 1, 2, 3, 4] }).score).toBe(7);
      }
    }
  });
});
