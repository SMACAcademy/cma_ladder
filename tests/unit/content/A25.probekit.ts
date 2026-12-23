/** Helpers shared by the examiner probes of A25 to A28: a reader for the printed question, and a sweep over seeds. */
import { expect } from 'vitest';
import type { EntryQuestion, FormatQuestion, McqQuestion, NumericQuestion, Question } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';

const FIRST = 1000;
const LAST = 1300;

/** Every number printed in `s`: '370 bats at ₹ 1,330 each' gives [370, 1330]. */
export const numbers = (s: string): number[] => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));

/** The printed table as a reader: the figure beside the only label that starts with `label`; 0 when `optional` and absent. */
export function reader(q: Question) {
  const rows = q.prompt.tables?.[0]?.rows ?? [];
  const find = (label: string) => {
    const exact = rows.filter((r) => r[0] === label);
    const hits = exact.length > 0 ? exact : rows.filter((r) => r[0]?.startsWith(label));
    expect(hits.length, `${label} in ${q.prompt.text}`).toBe(1);
    return hits[0] as string[];
  };
  return { rows, cell: (label: string) => find(label)[1] ?? '', label: (start: string) => find(start)[0] ?? '', n: (label: string, i = 0) => numbers(find(label)[1] ?? '')[i] ?? NaN };
}
export type Reader = ReturnType<typeof reader>;

/** The figure the question treats as right. */
export function given(q: Question): number {
  if (q.kind === 'numeric') return (q as NumericQuestion).answer;
  const m = q as McqQuestion;
  return numbers(m.options.find((o) => o.id === m.answer)?.text ?? '')[0] ?? NaN;
}

export const right = (q: Question): string => (q as McqQuestion).options.find((o) => o.id === (q as McqQuestion).answer)?.text ?? '';

/** An entry as sorted lines, 'dr Bank A/c 5000'. */
export const lines = (q: Question): string[] => (q as EntryQuestion).answer.map((l) => `${l.side} ${l.account} ${l.amount}`).sort();

/** A statement as 'label: dr/cr', with a dash for an empty cell, in no fixed order. */
export const cells = (q: Question): string[] => (q as FormatQuestion).answer.map((r) => `${r.label}: ${r.cells.map((c) => c ?? '-').join('/')}`).sort();

/** Runs `check` on every seed of a template and fails unless each named branch turns up. `check` returns the branch it saw. */
export function sweeper(templates: Template[]) {
  const seen = new Set<string>();
  return {
    seen,
    sweep(id: string, check: (q: Question, r: Reader) => string | undefined, branches: string[] = []): void {
      seen.add(id);
      const t = templates.find((x) => x.id === id);
      if (t === undefined) throw new Error(`no template ${id}`);
      const met = new Set<string>();
      for (let seed = FIRST; seed <= LAST; seed++) {
        const q = buildQuestion(t, seed).question;
        const b = check(q, reader(q));
        if (b !== undefined) met.add(b);
      }
      expect([...met].filter((b) => branches.length > 0 && !branches.includes(b)), `${id}: unknown branch`).toEqual([]);
      expect(branches.filter((b) => !met.has(b)), `${id}: branch never met`).toEqual([]);
    },
  };
}

/** Templates that ask for an amount, an entry or an account and were not swept. */
export function unswept(templates: Template[], seen: Set<string>): string[] {
  return templates
    .filter((t) => {
      const q = buildQuestion(t, FIRST).question;
      return q.kind !== 'mcq' || q.options.every((o) => /^(₹ )?[\d,.]+%?$/.test(o.text));
    })
    .map((t) => t.id)
    .filter((id) => !seen.has(id));
}
