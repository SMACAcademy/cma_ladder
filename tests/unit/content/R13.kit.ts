/** Checks shared by the tests of R13 to R17: the marks and kinds of a Final topic, options that lie close together, and readers of quotations. */
import { expect, it } from 'vitest';
import type { McqQuestion, TfQuestion, TopicPack } from '@/content/types';
import type { Template } from '@/generators/api';
import { answerOf, build, n } from './C01.suite';

export interface Printed { quoted: string; base: string; bid: number; ask: number }
/** Every '₹ per US $: bid 92.30, ask 92.55' of a question, in order. */
export const quotes = (q: { prompt: { text: string } }): Printed[] =>
  [...q.prompt.text.matchAll(/([^\s(:“]+(?: \$)?) per ([^:]{1,8}): bid (\d+\.\d+), ask (\d+\.\d+)/g)].map((m) => ({ quoted: m[1]!, base: m[2]!, bid: Number(m[3]), ask: Number(m[4]) }));

const FIGURE = /^(?:₹|US \$|A \$|S \$|€|£|¥|CHF)? ?[\d,]+(?:\.\d+)?%?(?: (?:per|crore|lakh|contracts?|months?|a year)\b.*)?$/;

export function finalChecks(templates: readonly Template[], pack: TopicPack, apart = 0.00002) {
  it('carries 2 marks a question and is mostly multiple choice', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
  });

  it('the size of the right figure does not give it away, and options differ', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      for (let seed = 1; seed <= 300; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const texts = q.options.map((o) => o.text);
        expect(new Set(texts).size, q.id).toBe(4);
        if (!texts.every((x) => FIGURE.test(x))) { places.fill(0); break; }
        const sizes = texts.map(n);
        const right = n(answerOf(q));
        for (const v of sizes) if (v !== right) expect(Math.abs(v - right), `${q.id}: ${texts.join(' / ')}`).toBeGreaterThanOrEqual(right * apart);
        places[sizes.filter((v) => v < right).length]! += 1;
      }
      expect(Math.max(...places) / 300, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.72);
    }
  });

  it('every quotation has a bid below its ask, and the question says what it gives', () => {
    for (const t of templates) for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      const all = quotes(q);
      for (const x of all) expect(x.bid, q.id).toBeLessThan(x.ask);
      if (all.length > 0 && q.conventions.length > 0) expect(q.conventions.join(' '), q.id).toMatch(/gives?|rates of the bank/);
    }
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });
}

/** How often each outcome of a question comes up; every one must be seen often enough. */
export function bothWays(templates: readonly Template[], id: string, of: (q: McqQuestion) => string | boolean, least = 40, kinds = 2, seeds = 200) {
  const seen = new Map<string, number>();
  for (let s = 1; s <= seeds; s++) { const k = String(of(build<McqQuestion>(templates, id, s))); seen.set(k, (seen.get(k) ?? 0) + 1); }
  expect(seen.size, `${id}: ${[...seen.keys()].join(' / ')}`).toBeGreaterThanOrEqual(kinds);
  expect(Math.min(...seen.values()), id).toBeGreaterThanOrEqual(least);
}
