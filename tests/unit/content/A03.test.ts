import { describe, expect, it } from 'vitest';
import type { EntryQuestion, McqQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { runHarness, visibleStrings } from '@/generators/harness';
import { own, templates } from '@/generators/A/A03';
import { readPrompt, readSentence } from '@/generators/A/A03.check';
import { mark } from '@/play/marking';
import { loadDenylist } from '../../../scripts/audit-originality';

const DENYLIST = loadDenylist();

const build = <Q extends Question>(id: string, seed: number): Q => {
  const t = [...own, ...templates].find((x) => x.id === id);
  if (t === undefined) throw new Error(id);
  return buildQuestion(t, seed).question as Q;
};

describe('A03 templates', () => {
  it('fits the exam: 18 templates or more, 70% mcq, five mcq at each difficulty, unique ids, every concept served', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length);
    for (const t of templates) expect(t.topicId).toBe('A03');
    expect(templates.length).toBeGreaterThanOrEqual(18);
    const mcq = templates.filter((t) => t.kind === 'mcq');
    expect(mcq.length / templates.length).toBeGreaterThanOrEqual(0.7);
    for (const d of ['easy', 'medium', 'complex'] as const) expect(mcq.filter((t) => t.difficulty === d).length, d).toBeGreaterThanOrEqual(5);
    for (const c of ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c10', 'c11']) expect(templates.filter((t) => t.conceptId === c).length, c).toBeGreaterThanOrEqual(2);
  });

  it('every template passes the harness over 300 seeds', () => {
    const result = runHarness(templates, { seeds: 300, maxRejectRate: 0.25, denylist: DENYLIST });
    expect(result.issues.slice(0, 10)).toEqual([]);
  }, 30_000);

  it('every answer earns full marks and no listed mistake does, over 40 seeds', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        if (q.kind === 'mcq') {
          expect(mark(q, { kind: 'mcq', option: q.answer }).correct).toBe(true);
          for (const e of q.errors) expect(mark(q, { kind: 'mcq', option: e.value }).correct, t.id).toBe(false);
        }
        if (q.kind === 'entry') {
          expect(mark(q, { kind: 'entry', lines: q.answer }).correct).toBe(true);
          for (const e of q.errors) expect(mark(q, { kind: 'entry', lines: e.value }).correct, t.id).toBe(false);
        }
        if (q.kind === 'numeric') {
          expect(mark(q, { kind: 'numeric', text: String(q.answer) }).correct).toBe(true);
          for (const e of q.errors) expect(e.value, t.id).not.toBe(q.answer);
        }
      }
    }
  }, 30_000);

  it('every mistake on an entry balances and uses offered accounts, so it can be keyed in', () => {
    const total = (ls: EntryQuestion['answer'], s: 'dr' | 'cr') => ls.filter((l) => l.side === s).reduce((a, l) => a + l.amount, 0);
    for (const t of templates.filter((x) => x.kind === 'entry')) {
      for (let seed = 1; seed <= 60; seed++) {
        const q = buildQuestion(t, seed).question as EntryQuestion;
        for (const e of q.errors) {
          expect(total(e.value, 'dr'), `${t.id} ${e.mistake}`).toBe(total(e.value, 'cr'));
          for (const l of e.value) expect(q.accounts, `${t.id} ${e.mistake}`).toContain(l.account);
        }
      }
    }
  });

  it('mcq options never tie, and no text names a source', () => {
    for (const t of templates) {
      for (let seed = 1; seed <= 40; seed++) {
        const q = buildQuestion(t, seed).question;
        if (q.kind === 'mcq') expect(new Set(q.options.map((o) => o.text)).size, t.id).toBe(4);
        for (const s of visibleStrings(q)) expect(s).not.toMatch(/study material|the book\b|ICAI/);
      }
    }
  });
});

describe('A03 hand-worked checks', () => {
  it('reads a settlement sentence by hand', () => {
    expect(readSentence('Kiran Joshi, who owed ₹ 50,000, paid ₹ 48,000 by cheque in full settlement.')).toEqual([
      { account: 'Bank A/c', side: 'dr', amount: 48000 },
      { account: 'Discount Allowed A/c', side: 'dr', amount: 2000 },
      { account: 'Kiran Joshi A/c', side: 'cr', amount: 50000 },
    ]);
  });

  it('a recovered bad debt never touches the customer’s account', () => {
    expect(readSentence('A debt of ₹ 30,000 from Harish Gupta was written off last year; Harish Gupta has now paid ₹ 5,000 by cheque.')).toEqual([
      { account: 'Bank A/c', side: 'dr', amount: 5000 },
      { account: 'Bad Debts Recovered A/c', side: 'cr', amount: 5000 },
    ]);
  });

  it('every sentence-based entry question is read by the independent reader', () => {
    for (const t of own.filter((x) => x.kind === 'entry')) {
      const q = buildQuestion(t, 7).question as EntryQuestion;
      expect(readPrompt(q.prompt.text), t.id).not.toBeNull();
    }
  });

  it('a profit-or-loss answer always says which it is', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>('A03.mcq-profit-or-loss', seed);
      const answer = q.options.find((o) => o.id === q.answer)?.text ?? '';
      expect(answer).toMatch(/^(Profit|Loss) of ₹ /);
    }
  });

  it('true/false statements come out both ways', () => {
    const seen = new Set<boolean>();
    for (let seed = 1; seed <= 30; seed++) seen.add(build<TfQuestion>('A03.tf-classification', seed).answer);
    expect(seen.size).toBe(2);
  });

  it('hand-worked: profit from codes and the total of a journal', () => {
    const amounts = (rows: string[][] | undefined) => (rows ?? []).map((r) => Number((r[1] ?? '').replace(/\D/g, '')));
    const shown = (q: McqQuestion) => Number((q.options.find((o) => o.id === q.answer)?.text ?? '').replace(/\D/g, ''));
    const byCode = build<McqQuestion>('A03.mcq-profit-by-code', 3);
    const [, , sales = 0, cost = 0, overhead = 0, other = 0, loss = 0] = amounts(byCode.prompt.tables?.[1]?.rows);
    expect(shown(byCode)).toBe(sales + other - cost - overhead - loss);
    const journal = build<McqQuestion>('A03.mcq-journal-total', 3);
    const text = (journal.prompt.tables?.[0]?.rows ?? []).map((r) => r[1] ?? '');
    const first = (s: string | undefined) => Number((/₹ ([\d,]+)/.exec(s ?? '')?.[1] ?? '').replace(/,/g, ''));
    const pct = Number(/discount (\d+)%/.exec(text[0] ?? '')?.[1]);
    expect(shown(journal)).toBe((first(text[0]) * (100 - pct)) / 100 + first(text[2]) + first(text[3]));
  });
});
