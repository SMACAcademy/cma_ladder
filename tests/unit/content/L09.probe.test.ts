/**
 * Examiner probe for L09. Every verdict is re-derived from the printed question alone by a rule table
 * written here from the Act, independent of the generators' banks and verify routes, for seeds 1000 to
 * 1400 of every template. Each table also fails if one of its branches never appears, so every statement,
 * scenario, event, case and numeric variant is forced.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L09';
import { sceneTemplates } from '@/generators/L/L09.scenes';

const SEEDS = Array.from({ length: 401 }, (_, i) => 1000 + i);
const ACT = 'Answer under the Indian Contract Act, 1872.';

function build<Q extends Question>(id: string, seed: number): Q {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return buildQuestion(t, seed).question as Q;
}

const money = (s: string | undefined): number => {
  const m = /₹ ([\d,]+)/.exec(s ?? '');
  return m ? Number((m[1] ?? '').replace(/,/g, '')) : NaN;
};
const cells = (q: Question): number[] => (q.prompt.tables?.[0]?.rows[0] ?? []).map(money);
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

function formOk(q: Question, id: string) {
  expect(q.conventions, id).toContain(ACT);
  for (const s of visibleStrings(q)) {
    expect(s, id).not.toMatch(/\bs\.\s?\d|\bsec\.\s?\d|study material|the book\b|textbook|chapter \d|page \d/i);
    expect(s, id).not.toMatch(/\b(he|she|him|his|her|hers)\b/i);
  }
}

/** The one key of `table` found in `text`. */
function hit(text: string, table: Record<string, unknown>): string {
  const hits = Object.keys(table).filter((k) => text.includes(k));
  if (hits.length !== 1) throw new Error(`${hits.length} rule hits for: ${text}`);
  return hits[0] as string;
}

const TF: Record<string, Record<string, boolean>> = {
  'L09.tf-essentials': {
    'needs delivery of goods for some purpose': true, 'by any act that puts them': true, 'already holds another': true, 'returned as a suit': true, 'receives nothing for keeping': true,
    'exclusive benefit of the bailor': true, 'bank locker': false, 'transfers the ownership': false, 'flat let out': false, 'currency notes': false, 'employer’s tools': false, 'personally hands': false,
  },
  'L09.tf-pledge': {
    'is the bailment of goods as security': true, 'the bailor is called': true, 'keys of a godown': true, 'Every pledge is': true, 'remains the owner': true,
    'signs a paper': false, 'becomes the owner': false, 'title deeds': false, 'freely use': false, 'left with a repairer': false,
  },
  'L09.tf-pawnee': {
    'interest on it and necessary expenses': true, 'may recover from the pawnor extraordinary': true, 'sue on the debt': true, 'after giving the pawnor reasonable notice': true, 'brings in less': true, 'redeem the goods at any time': true,
    'must take care of the goods pledged': true, 'without giving the pawnor any notice': false, 'brings in more': false, 'earlier debt': false, 'until extraordinary expenses': false, 'loses the right': false,
  },
};

describe('L09 probe: seeds 1000 to 1400, every branch', () => {
  it('every template is covered by a table or a numeric check', () => {
    const covered = [...Object.keys(TF), 'L09.mcq-pawnee-sale',];
    expect(covered.sort()).toEqual(templates.filter((t) => !sceneTemplates.some((x) => x.id === t.id)).map((t) => t.id).sort());
  });

  for (const [id, table] of Object.entries(TF)) {
    it(`${id}: verdict follows the statement`, () => {
      const seen = new Set<string>();
      for (const seed of SEEDS) {
        const q = build<TfQuestion>(id, seed);
        formOk(q, id);
        const key = hit(q.prompt.text.split('\n\n')[1] ?? '', table);
        seen.add(key);
        expect(q.answer, q.prompt.text).toBe(table[key]);
        expect(q.reason, id).toMatch(/\S/);
      }
      expect(Object.keys(table).filter((k) => !seen.has(k)), id).toEqual([]);
    });
  }

  it('L09.mcq-pawnee-sale: balance against debt, interest and necessary expenses', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L09.mcq-pawnee-sale', seed);
      formOk(q, q.templateId);
      const [debt = NaN, interest = NaN, expenses = NaN, sale = NaN] = cells(q);
      const balance = sale - debt - interest - expenses;
      expect(balance).not.toBe(0);
      expect(money(answerText(q))).toBe(Math.abs(balance));
      expect(answerText(q).endsWith(balance > 0 ? 'by the pawnee to the pawnor' : 'by the pawnor to the pawnee')).toBe(true);
      seen.add(balance > 0 ? 'surplus' : 'shortfall');
    }
    expect(seen.size).toBe(2);
  });
});
