import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L09';
import { ESSENTIALS } from '@/generators/L/L09.bailment';
import { FROM_PAWNEE, FROM_PAWNOR, PAWNEE, PLEDGE } from '@/generators/L/L09.pledge';
import { ACT, optionText, rupeesIn } from '@/generators/L/L09.shared';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

/** The local originality denylist (env ORIGINALITY_DENYLIST or .audit/denylist.txt); empty when neither exists. */
const DENYLIST = loadDenylist();

const IDS: [string, Question['kind'], Question['difficulty'], string][] = [
  ['L09.tf-essentials', 'tf', 'easy', 'c1'],
  ['L09.tf-pledge', 'tf', 'easy', 'c7'],
  ['L09.tf-pawnee', 'tf', 'medium', 'c9'],
  ['L09.mcq-pawnee-sale', 'mcq', 'complex', 'c9'],
  ['L09.mcq-bailment-right', 'mcq', 'easy', 'c1'],
  ['L09.mcq-duty-broken', 'mcq', 'easy', 'c3'],
  ['L09.mcq-name-the-deal', 'mcq', 'easy', 'c7'],
  ['L09.mcq-pledge-right', 'mcq', 'easy', 'c7'],
  ['L09.mcq-pawnee-right', 'mcq', 'easy', 'c9'],
  ['L09.mcq-is-bailment', 'mcq', 'medium', 'c1'],
  ['L09.mcq-bailor-liable', 'mcq', 'medium', 'c2'],
  ['L09.mcq-who-bears-loss', 'mcq', 'medium', 'c3'],
  ['L09.mcq-pledge-valid', 'mcq', 'medium', 'c8'],
  ['L09.mcq-pawnee-may', 'mcq', 'medium', 'c9'],
  ['L09.mcq-bailor-three', 'mcq', 'complex', 'c2'],
  ['L09.mcq-bailee-three', 'mcq', 'complex', 'c3'],
  ['L09.mcq-agent-three', 'mcq', 'complex', 'c8'],
  ['L09.mcq-retain-amount', 'mcq', 'complex', 'c9'],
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

/** Figures in the first table row, read back from '₹ 1,20,000' cells. */
const figures = (q: Question) => (q.prompt.tables?.[0]?.rows[0] ?? []).map((c) => rupeesIn(c)[0] ?? NaN);

describe('L09 bailment and pledge generators', () => {
  it('has every planned template with its kind, difficulty, concept and topic', () => {
    expect(templates.length).toBeGreaterThanOrEqual(18);
    expect(templates.map((t) => t.id).sort()).toEqual(IDS.map((x) => x[0]).sort());
    for (const [id, kind, difficulty, concept] of IDS) {
      const t = byId(id);
      expect([t.kind, t.difficulty, t.conceptId, t.topicId], id).toEqual([kind, difficulty, concept, 'L09']);
    }
  });

  it('all L09 templates pass the harness over 300 seeds', () => {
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
          expect(s, t.id).not.toMatch(/\.\.|\.,/);
        }
      }
    }
  });

  it('true/false banks are balanced and every statement is unique', () => {
    for (const bank of [ESSENTIALS, PLEDGE, PAWNEE]) {
      const trues = bank.filter((s) => s.answer).length;
      expect(trues).toBeGreaterThanOrEqual(5);
      expect(bank.length - trues).toBeGreaterThanOrEqual(4);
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

  it('after a sale the shortfall or surplus is measured against debt, interest and expenses (hand check)', () => {
    const dirs = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>('L09.mcq-pawnee-sale', seed);
      const [debt = 0, interest = 0, expenses = 0, sale = 0] = figures(q);
      const balance = sale - debt - interest - expenses;
      const shown = optionText(q, q.answer);
      expect(rupeesIn(shown)[0]).toBe(Math.abs(balance));
      expect(shown.endsWith(balance > 0 ? FROM_PAWNEE : FROM_PAWNOR)).toBe(true);
      dirs.add(balance > 0 ? 'surplus' : 'shortfall');
      const slips = q.options.filter((o) => o.id !== q.answer).map((o) => rupeesIn(o.text)[0] ?? 0);
      expect(slips).toContain(Math.abs(sale - debt));
      expect(slips).toContain(Math.abs(sale - debt - interest));
    }
    expect(dirs.size).toBe(2);
  });
});
