import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A44.pack';
import { templates } from '@/generators/A/A44';
import { answerOf, at, build, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const ratios = (q: McqQuestion) => [...q.prompt.text.matchAll(/\d+(?::\d+)+/g)].map((m) => m[0].split(':').map(Number));
/** Shares as decimals. */
const shares = (r: number[] = []) => r.map((x) => x / r.reduce((s, v) => s + v, 0));
const names = (q: McqQuestion) => [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
const gone = (q: McqQuestion) => names(q).indexOf(/\. (\w+) retires/.exec(q.prompt.text)?.[1] ?? '');
const staying = (q: McqQuestion) => [0, 1, 2].filter((i) => i !== gone(q));
/** The printed option is a ratio with these shares, in lowest terms. */
const sameShares = (q: McqQuestion, want: number[]) => {
  const r = answerOf(q).split(':').map(Number);
  shares(r).forEach((s, i) => expect(s, q.prompt.text).toBeCloseTo((want[i] ?? NaN) / want.reduce((x, y) => x + y, 0), 9));
  for (let d = 2; d <= Math.max(...r); d++) expect(r.every((x) => x % d === 0)).toBe(false);
  return answerOf(q);
};
const MONTH = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Months from 31 March to the end of the month in which the amount was paid. */
const waited = (q: McqQuestion) => MONTH.indexOf(/on \d+ (\w+) 2026\./.exec(q.prompt.text.split('was due')[1] ?? '')?.[1] ?? '') + 1;

describe('A44 retirement of a partner: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A44.new-ratio-after-retirement': (q) => sameShares(q, staying(q).map((i) => ratios(q)[0]?.[i] ?? NaN)),
      'A44.gaining-ratio': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        return sameShares(q, staying(q).map((i, k) => (w[k] ?? NaN) - (o[i] ?? NaN)));
      },
      'A44.new-ratio-when-the-share-is-divided': (q) => {
        const [o, s] = ratios(q).map(shares) as [number[], number[]];
        return sameShares(q, staying(q).map((i, k) => (o[i] ?? NaN) + (o[gone(q)] ?? NaN) * (s[k] ?? NaN)));
      },
      'A44.goodwill-credited-to-the-retiring-partner': (q) => Math.round((rs(q)[0] ?? NaN) * Number(/(\d) years/.exec(q.prompt.text)?.[1]) * (shares(ratios(q)[0])[gone(q)] ?? NaN)),
      'A44.goodwill-debited-to-a-gaining-partner': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const gains = staying(q).map((i, k) => (w[k] ?? NaN) - (o[i] ?? NaN));
        expect((gains[0] ?? 0) + (gains[1] ?? 0)).toBeCloseTo(o[gone(q)] ?? NaN, 9);
        return Math.round((rs(q)[0] ?? NaN) * (gains[0] ?? NaN));
      },
      'A44.goodwill-hidden-in-a-settlement': (q) => {
        const [capital = NaN, reserve = NaN, loss = NaN, paid = NaN] = rs(q);
        const [x = NaN, y = NaN, z = NaN] = shares(ratios(q)[0]);
        return Math.round((paid - (capital + reserve * z - loss * z)) * (x / (x + y)));
      },
      'A44.goodwill-in-the-books-on-retirement': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const [book = NaN, value = NaN] = rs(q);
        const old = o[staying(q)[0] ?? 0] ?? NaN;
        return Math.round(book * old + value * (w[0] ?? NaN) - value * old);
      },
      'A44.share-of-reserve-and-revaluation': (q) => {
        const s = shares(ratios(q)[0])[gone(q)] ?? NaN;
        return Math.round((rs(q)[0] ?? NaN) * s - (rs(q)[1] ?? NaN) * s);
      },
      'A44.amount-due-to-the-retiring-partner': (q) => {
        const s = shares(ratios(q)[0])[gone(q)] ?? NaN;
        const firm = ['General reserve of the firm', 'Profit on revaluation, for the firm', 'Goodwill of the firm, not in the books'].reduce((t, l) => t + at(q, l), 0);
        return Math.round(at(q, 'Capital account, credit balance') - at(q, 'Current account, debit balance') + at(q, 'Loan that this partner gave to the firm') + firm * s);
      },
      'A44.first-instalment-of-a-partners-loan': (q) => {
        const loan = rs(q)[0] ?? NaN;
        return Math.round(loan / Number(/in (\d) equal/.exec(q.prompt.text)?.[1]) + (loan * (pc(q)[0] ?? NaN)) / 100);
      },
      'A44.later-instalment-of-a-partners-loan': (q) => {
        const [due = NaN, cash = NaN] = rs(q);
        const years = Number(/in (\d) equal/.exec(q.prompt.text)?.[1]);
        const nth = ['first', 'second', 'third', 'fourth'].indexOf(/as the (\w+) of/.exec(q.prompt.text)?.[1] ?? '') + 1;
        let left = due - cash;
        let paid = 0;
        for (let i = 1; i <= nth; i++) {
          paid = (due - cash) / years + (left * (pc(q)[0] ?? NaN)) / 100;
          left -= (due - cash) / years;
        }
        return Math.round(paid);
      },
      'A44.loan-left-after-fixed-payments': (q) => {
        let [left = NaN] = rs(q);
        for (let y = 0; y < 2; y++) left += (left * (pc(q)[0] ?? NaN)) / 100 - (rs(q)[1] ?? NaN);
        return Math.round(left);
      },
      'A44.interest-on-an-unpaid-share': (q) => Math.round(((rs(q)[0] ?? NaN) * 6 * waited(q)) / 1200),
      'A44.better-claim-under-section-37': (q) => {
        const [unpaid = NaN, b = NaN, c = NaN, profit = NaN] = rs(q);
        return Math.round(Math.max((unpaid * 6) / 100, (profit * unpaid) / (unpaid + b + c)));
      },
      'A44.gap-between-the-claims-of-section-37': (q) => {
        const [unpaid = NaN, capital = NaN, yearly = NaN] = rs(q);
        const interest = (unpaid * 6 * waited(q)) / 1200;
        const profit = (((yearly * waited(q)) / 12) * unpaid) / (unpaid + capital);
        expect(q.explanation.startsWith('The share of profit')).toBe(profit > interest);
        return Math.round(Math.abs(profit - interest));
      },
      'A44.capitals-fitted-to-the-new-ratio': (q) => {
        const [ha = NaN, , total = NaN] = rs(q);
        const d = total * (shares(ratios(q)[0])[0] ?? NaN) - ha;
        expect(q.prompt.text.includes('bring in?')).toBe(d > 0);
        return Math.round(Math.abs(d));
      },
      'A44.cash-brought-to-pay-the-retiring-partner': (q) => {
        const [ha = NaN, hb = NaN] = rs(q);
        const missing = at(q, 'Due to the retiring partner') + at(q, 'Bank balance to be left') - at(q, 'Bank balance now');
        return Math.round((ha + hb + missing) * (shares(ratios(q)[0])[0] ?? NaN) - ha);
      },
      'A44.one-partner-leaves-and-another-joins': (q) => {
        const [o, w] = ratios(q).map(shares) as [number[], number[]];
        const d = (rs(q)[0] ?? NaN) * ((o[0] ?? NaN) - (w[0] ?? NaN));
        expect(q.prompt.text.includes('credited')).toBe(d > 0);
        return Math.round(Math.abs(d));
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const p = build<McqQuestion>(templates, 'A44.effect-on-the-retiring-partner', seed);
      if (/April 2026/.test(p.prompt.text) && !/new ratio/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('expense');
      if (/loss|drawings|takes over|doubtful/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('debited');
      if (/reserve|share of the goodwill|rise|Salary/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('credited');
    }
  });
});
