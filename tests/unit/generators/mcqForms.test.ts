import { describe, expect, it } from 'vitest';
import type { EntryQuestion, McqQuestion, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { runHarness } from '@/generators/harness';
import { entryMcq, entryText, examTemplates, pairMcq } from '@/generators/shared/mcqForms';
import { own } from '@/generators/A/A13';

const entry = own.find((t) => t.id === 'A13.entry-special-fund') as Template<EntryQuestion>;
const tf = own.find((t) => t.id === 'A13.tf-special-items') as Template<TfQuestion>;
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

describe('entryText', () => {
  it('writes the debits first, with the amounts', () => {
    expect(entryText([{ account: 'Sales A/c', side: 'cr', amount: 22000 }, { account: 'Bank A/c', side: 'dr', amount: 22000 }])).toBe('Dr Bank A/c ₹ 22,000; Cr Sales A/c ₹ 22,000');
  });
});

describe('entryMcq', () => {
  const twin = entryMcq(entry, { difficulty: 'easy' });

  it('asks for the right entry among balanced entries, each wrong one with its mistake', () => {
    expect(twin).toMatchObject({ id: 'A13.entry-special-fund-mcq', kind: 'mcq', difficulty: 'easy', conceptId: entry.conceptId, version: entry.version });
    for (const seed of SEEDS) {
      const q = buildQuestion(twin, seed).question as McqQuestion;
      expect(q.prompt.text).toMatch(/Which is the right journal entry\?$/);
      expect(q.prompt.text).not.toMatch(/\bPass\b/);
      expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
      for (const o of q.options) expect(o.text).toMatch(/^Dr .+ ₹ [\d,]+; Cr .+ ₹ [\d,]+$/);
      expect(q.errors).toHaveLength(3);
      expect(twin.verify(q)).toBe(true);
      expect(twin.verify({ ...q, answer: q.errors[0]!.value })).toBe(false);
    }
  });

  it('does not give the right entry away by the pair of entries that reverse each other', () => {
    const sides = (text: string) => text.split('; ').sort().join('; ');
    const other = (text: string) => sides(text.replace(/\b(Dr|Cr) /g, (m) => (m === 'Dr ' ? 'Cr ' : 'Dr ')));
    let chance = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const q = buildQuestion(twin, seed).question as McqQuestion;
      const paired = q.options.filter((o) => q.options.some((x) => sides(x.text) === other(o.text)));
      if (paired.length === 2 && paired.some((o) => o.id === q.answer)) chance += 1 / 2;
      if (paired.length === 4) chance += 1 / 4;
      expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
    }
    expect(chance / 300).toBeLessThan(0.35);
  });

  it('passes the harness', () => {
    expect(runHarness([twin], { seeds: 100, maxRejectRate: 0.25, denylist: [] }).issues).toEqual([]);
  });
});

describe('pairMcq', () => {
  const pair = pairMcq(tf);

  it('offers the four verdicts, gives each of them on some seed and rejects a wrong one', () => {
    expect(pair).toMatchObject({ id: 'A13.tf-special-items-pair', kind: 'mcq', difficulty: 'complex' });
    const answers = new Set<string>();
    for (const seed of SEEDS) {
      const q = buildQuestion(pair, seed).question as McqQuestion;
      expect(q.options.map((o) => o.text)).toEqual(['Only statement I', 'Only statement II', 'Both statements', 'Neither statement']);
      expect(q.errors.filter((e) => e.key === true)).toHaveLength(1);
      expect(pair.verify(q)).toBe(true);
      expect(pair.verify({ ...q, answer: q.errors[0]!.value })).toBe(false);
      answers.add(q.answer);
    }
    expect([...answers].sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('passes the harness', () => {
    expect(runHarness([pair], { seeds: 100, maxRejectRate: 0.25, denylist: [] }).issues).toEqual([]);
  });
});

describe('examTemplates', () => {
  it('keeps the typed templates and lists the forms asked for', () => {
    const ids = examTemplates(own, { typed: ['A13.tf-subscriptions'], entries: { [entry.id]: 'medium' }, pairs: { [tf.id]: 'complex' } }).map((t) => t.id);
    expect(ids).toContain('A13.tf-subscriptions');
    expect(ids).toContain(`${entry.id}-mcq`);
    expect(ids).toContain(`${tf.id}-pair`);
    expect(ids).toContain('A13.consumables-consumed-mcq');
    expect(ids).not.toContain(entry.id);
    expect(ids).not.toContain('A13.consumables-consumed');
  });

  it('refuses an id that the topic does not have', () => {
    expect(() => examTemplates(own, { typed: ['A13.no-such'] })).toThrow(/no such template/);
    expect(() => examTemplates(own, { typed: [], entries: { [tf.id]: 'easy' } })).toThrow(/is not a/);
  });
});
