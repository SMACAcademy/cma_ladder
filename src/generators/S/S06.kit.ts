/**
 * Shared by the topics on strategic analysis (S06 to S10): the builders of S01, a sorting question with labels that are
 * left out where they could be argued for, and a question on what is missing from a list.
 */
import { rich } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { answerText, meta, textMcq, withRetries, type Category, type Head, type McqBody } from '../C/costing.shared';
import { err, pickTemplate } from './S01.kit';

export { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from './S01.kit';
export type { Category } from '../C/costing.shared';

/** Something to be sorted. `near` is the usual wrong label; labels in `avoid` are never offered, as they could be argued for. */
export interface Sorted<K extends string> {
  text: string;
  short: string;
  is: K;
  near: K;
  why: string;
  avoid?: readonly K[];
}

export const sorted = <K extends string>(is: K, near: K, short: string, text: string, why: string, ...avoid: K[]): Sorted<K> =>
  avoid.length > 0 ? { text, short, is, near, why, avoid } : { text, short, is, near, why };

/** The same for a question that never uses the case as an option. */
export const placed = <K extends string>(is: K, near: K, text: string, why: string, ...avoid: K[]): Sorted<K> => sorted(is, near, text, text, why, ...avoid);

const threeSlips = (q: McqQuestion) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1;

/** Print one case and ask under which of five or more labels it belongs. */
export function sortTemplate<K extends string>(h: Head & { cats: Record<K, Category>; items: readonly Sorted<K>[]; ask: string; hints: string[]; conventions?: string[] }): Template<McqQuestion> {
  const keys = Object.keys(h.cats) as K[];
  const text = (i: Sorted<K>) => `${i.text}\n\n${h.ask}`;
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng: Rng): McqBody | null => {
      const i = rng.pick(h.items);
      return textMcq(rng, {
        prompt: rich(text(i)),
        conventions: h.conventions ?? [],
        hints: h.hints,
        working: [{ title: 'Reasoning', text: i.why }],
        explanation: `${h.cats[i.is].label}. ${i.why}`,
        correct: h.cats[i.is].label,
        errors: keys.filter((k) => k !== i.is && !(i.avoid ?? []).includes(k)).map((k) => err(h.cats[k].label, h.cats[k].chosen ?? `Chose “${h.cats[k].label}”.`, h.cats[k].means, k === i.near ? true : undefined)),
      });
    }),
    verify(q) {
      const i = h.items.find((x) => text(x) === q.prompt.text);
      return i !== undefined && threeSlips(q) && answerText(q) === h.cats[i.is].label && q.options.every((o) => !(i.avoid ?? []).some((k) => h.cats[k].label === o.text));
    },
  };
}

/** `pickTemplate` for sorted cases: a case is never a wrong option where it could be argued for the label that is asked for. */
export function pickSorted<K extends string>(h: Omit<Parameters<typeof pickTemplate<K>>[0], 'items' | 'asks'> & { items: readonly Sorted<K>[]; asks: Record<K, string> }): Template<McqQuestion> {
  const base = pickTemplate<K>({ ...h, items: h.items.map(({ text, short, is, near, why }) => ({ text, short, is, near, why })) });
  const clear = (q: Pick<McqQuestion, 'prompt' | 'options'>) =>
    q.options.every((o) => !(h.items.find((i) => i.short === o.text)?.avoid ?? []).some((k) => h.asks[k] === q.prompt.text));
  return {
    ...base,
    generate(rng, ctx) {
      for (let i = 0; i < 40; i++) {
        const q = base.generate(rng, ctx);
        if (q !== null && clear(q)) return q;
      }
      return null;
    },
    verify: (q) => base.verify(q) && clear(q),
  };
}

/** A list with one case for every label but one: which label is missing? */
export function missingTemplate<K extends string>(h: Head & { cats: Record<K, Category>; items: readonly Sorted<K>[]; intro: (rng: Rng) => string; ask: string; hints: string[]; conventions?: string[] }): Template<McqQuestion> {
  const keys = Object.keys(h.cats) as K[];
  const byShort = (s: string) => h.items.find((i) => i.short === s);
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng: Rng): McqBody | null => {
      const gone = rng.pick(keys);
      const shown = rng.shuffle(keys.filter((k) => k !== gone)).map((k) => rng.pick(h.items.filter((i) => i.is === k && !(i.avoid ?? []).includes(gone))));
      const like = shown.find((i) => i.near === gone);
      if (like === undefined) return null;
      const label = (i: Sorted<K>) => h.cats[i.is].label;
      return textMcq(rng, {
        prompt: rich(`${h.intro(rng)}\n\n${shown.map((i) => `- ${i.short}`).join('\n')}\n\n${h.ask}`),
        conventions: h.conventions ?? [],
        hints: h.hints,
        working: shown.map((i) => ({ title: label(i), text: `${i.short}. ${i.why}` })),
        explanation: `${h.cats[gone].label}: none of the entries belongs there. ${h.cats[gone].means}`,
        correct: h.cats[gone].label,
        errors: shown.map((i) => err(label(i), 'Overlooked an entry of the list.', `The list has one: “${i.short}”. ${i.why}`, i === like ? true : undefined)),
      });
    }),
    verify(q) {
      const listed = q.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => byShort(l.slice(2))?.is);
      const gone = keys.filter((k) => !listed.includes(k));
      return listed.length === keys.length - 1 && !listed.includes(undefined) && gone.length === 1 && threeSlips(q) && answerText(q) === h.cats[gone[0] as K].label;
    },
  };
}
