/** Checks shared by the tests of the finance topics (Paper 11), beside those of `C01.suite` and `C22.kit`. */
import { expect, it } from 'vitest';
import type { McqQuestion, Question, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** A column of the table by years, found by the start of its heading. */
export function col(q: Question, head: string): number[] {
  const t = q.prompt.tables!.find((x) => x.head[0] === 'Year' && x.head.some((h) => h.startsWith(head)))!;
  const at = t.head.findIndex((h) => h.startsWith(head));
  return t.rows.map((r) => n(r[at]));
}
export const times = (xs: readonly number[], ys: readonly number[]) => xs.reduce((s, x, i) => s + x * ys[i]!, 0);
export const add = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
/** NPV by carrying a balance forward: what is still owed grows at the rate and falls by each flow. Negative when a balance is left. */
export function balanceLeft(outlay: number, flows: readonly number[], pct: number): number {
  return flows.reduce((owed, f) => owed * (1 + pct / 100) - f, outlay);
}
/** Years until the running total reaches `outlay`, each year's flow coming in evenly. */
export function yearsToRecover(outlay: number, flows: readonly number[]): number {
  let total = 0;
  for (const [i, f] of flows.entries()) {
    if (total + f >= outlay) return i + (outlay - total) / f;
    total += f;
  }
  return NaN;
}

export function financeChecks(templates: readonly Template[], pack: TopicPack) {
  intermediateChecks(templates, pack);

  it('a right number of years, or of rupees with a sign, is not given away by its place', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      const signs = { up: 0, down: 0 };
      let kind = '';
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const texts = q.options.map((o) => o.text);
        if (texts.every((x) => /^[\d.]+ years$/.test(x))) {
          kind = 'years';
          const right = n(answerOf(q));
          places[texts.map(n).filter((v) => v < right).length]! += 1;
        } else if (texts.every((x) => /^(Accept|Reject), as/.test(x))) {
          kind = 'signed';
          signs[answerOf(q).startsWith('Accept') ? 'up' : 'down'] += 1;
        } else break;
      }
      if (kind === 'years') expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
      if (kind === 'signed') expect(Math.min(signs.up, signs.down), `${t.id}: ${JSON.stringify(signs)}`).toBeGreaterThan(40);
    }
  });
}
