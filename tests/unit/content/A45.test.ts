import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A45.pack';
import { templates } from '@/generators/A/A45';
import { answerOf, at, build, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const ratios = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d+(?::\d+)+/g)].map((m) => m[0].split(':').map(Number));
/** Shares as decimals. */
const shares = (r: number[] = []) => r.map((x) => x / r.reduce((s, v) => s + v, 0));
const names = (q: McqQuestion) => [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
const gone = (q: McqQuestion) => names(q).indexOf(/(\w+) (?:dies on|retires)/.exec(q.prompt.text)?.[1] ?? '');
const staying = (q: McqQuestion) => [0, 1, 2].filter((i) => i !== gone(q));
/** The share of the partner who dies. */
const part = (q: McqQuestion) => shares(ratios(q)[0])[gone(q)] ?? NaN;
/** Months from 1 April 2026 to the end of the month of the death. */
const passed = (q: McqQuestion) => {
  const day = /(?:dies|died) on (\d+ \w+) 2026/.exec(q.prompt.text)?.[1];
  return new Date(`${day} 2026 UTC`).getUTCMonth() - 2;
};
const first = (q: McqQuestion, i = 0) => rs(q)[i] ?? NaN;

describe('A45 death of a partner and joint life policy: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A45.goodwill-debited-to-a-survivor': (q) => {
        const s = shares(ratios(q)[0]);
        const [a = NaN, b = NaN] = staying(q).map((i) => s[i]);
        // New share of the first survivor less the old one.
        return Math.round(first(q) * (a / (a + b) - a));
      },
      'A45.amount-due-to-the-executor': (q) =>
        Math.round(
          at(q, 'Capital on 1 April 2026') - at(q, 'Drawings since 1 April 2026') + at(q, 'General reserve of the firm') * part(q) - at(q, 'Loss on revaluation, for the firm') * part(q) +
            at(q, 'Goodwill of the firm, not in the books') * part(q) + at(q, 'Estimated profit of the firm up to the death') * part(q),
        ),
      'A45.claim-with-interest-and-salary-to-date': (q) => {
        let balance = first(q) + first(q, 4) - first(q, 2) - first(q, 3);
        for (let m = 0; m < passed(q); m++) balance += first(q, 1) + (first(q) * (pc(q)[0] ?? NaN)) / 1200;
        return Math.round(balance);
      },
      'A45.share-of-profit-by-time': (q) => Math.round((first(q) / 12) * passed(q) * part(q)),
      'A45.share-of-profit-by-average-and-time': (q) => Math.round(((first(q) - first(q, 1) + first(q, 2)) / 36) * passed(q) * part(q)),
      'A45.share-of-profit-by-sales': (q) => Math.round(first(q, 2) * part(q) * (first(q, 1) / first(q))),
      'A45.share-of-profit-with-changed-sales-and-rate': (q) => {
        const [grow = NaN, rate = NaN] = pc(q);
        const lower = Number(/(\d) percentage points lower/.exec(q.prompt.text)?.[1]);
        return Math.round((first(q) + (first(q) * grow) / 100) * part(q) * (rate / 100 - lower / 100));
      },
      'A45.share-by-sales-against-share-by-time': (q) => {
        const sales = (first(q, 2) * first(q, 1)) / first(q);
        const time = (first(q, 1) / 12) * passed(q);
        expect(q.prompt.text.includes('larger on the basis of sales')).toBe(sales > time);
        return Math.round(Math.abs(sales * part(q) - time * part(q)));
      },
      'A45.paid-to-the-executor-with-interest': (q) => {
        const [, day] = /the rest on (\d+ \w+ \d{4})/.exec(q.prompt.text) ?? [];
        const until = new Date(`${day} UTC`);
        const months = (until.getUTCFullYear() - 2026) * 12 + until.getUTCMonth() - 8;
        const rest = first(q) - first(q, 1);
        return Math.round(rest + ((rest * (pc(q)[0] ?? NaN)) / 1200) * months);
      },
      'A45.interest-of-a-year-with-a-payment-in-it': (q) => {
        const parts = Number(/in (\d) equal/.exec(q.prompt.text)?.[1]);
        let interest = 0;
        for (let m = 1; m <= 12; m++) interest += (first(q) * (m <= passed(q) ? 1 : 1 - 1 / parts) * (pc(q)[0] ?? NaN)) / 1200;
        return Math.round(interest);
      },
      'A45.share-in-the-policy-money': (q) => {
        const to = names(q).findIndex((n) => new RegExp(`credited to (the account of )?${n}\\?`).test(q.prompt.text));
        return Math.round(first(q) * (shares(ratios(q)[0])[to] ?? NaN));
      },
      'A45.charged-to-profit-in-three-years': (q) => {
        // Year by year: what the account shows before the entry, less the surrender value.
        let [charged, held] = [0, 0];
        for (const v of [0, first(q, 1), first(q, 2)]) {
          charged += held + first(q) - v;
          held = v;
        }
        return charged;
      },
      'A45.policy-written-down-in-a-year': (q) => first(q, 1) - (first(q, 2) - first(q)),
      'A45.policy-at-surrender-value-on-a-death': (q) => Math.round((first(q, 2) - (first(q) + first(q, 1))) * part(q)),
      'A45.policy-with-a-reserve-on-a-death': (q) => Math.round((first(q, 2) + first(q) - first(q) - first(q, 1)) * part(q)),
      'A45.policy-adjusted-on-a-retirement': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        // The policy raised in the old ratio and written off in the new one.
        const i = staying(q)[0] ?? 0;
        return Math.round(first(q, 1) * (w[0] ?? NaN) - first(q, 1) * (o[i] ?? NaN));
      },
      'A45.separate-policies-on-a-death': (q) => {
        const worth = [0, 1, 2].map((i) => first(q, i) * (i === gone(q) ? 1 : (pc(q)[0] ?? NaN) / 100));
        return Math.round(worth.reduce((s, x) => s + x, 0) * part(q));
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const p = build<McqQuestion>(templates, 'A45.amount-that-counts-for-the-policy', seed);
      if (/partner dies|last day/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toBe('The sum assured');
      if (/admitted|gives the policy up|reserve method\./.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toBe('The surrender value');
      if (/yearly|in April/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toBe('The premium of the year');
      if (/privately/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('nothing is entered');
      const s = build<McqQuestion>(templates, 'A45.entries-after-a-death', seed);
      if (/policy whose premiums|general reserve/.test(s.prompt.text)) expect(answerOf(s)).toMatch(/all (three )?partners’ Capital/);
      if (/a loss is estimated/.test(s.prompt.text)) expect(answerOf(s)).toMatch(/^Debit Eshan’s Capital/);
    }
  });
});
