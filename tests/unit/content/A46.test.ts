import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A46.pack';
import { templates } from '@/generators/A/A46';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const ratio = (q: McqQuestion) => (/\d+(?::\d+)+/.exec(q.prompt.text)?.[0] ?? '').split(':').map(Number);
const shares = (r: number[]) => r.map((x) => x / r.reduce((s, v) => s + v, 0));
const col = (q: McqQuestion, c: number) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[c]));
const S = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('A46 dissolution and insolvency: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A46.premium-to-be-returned': (q) => {
        const months = cap(q, /term of (\d)/) * 12;
        return Math.round(((rs(q)[0] ?? NaN) / months) * (months - cap(q, /After (\d+)/)));
      },
      'A46.cash-left-for-the-capitals': (q) => S(col(q, 1).map((x, i) => [1, 1, -1, -1, -1, 0][i]! * x)),
      'A46.result-of-realisation': (q) => {
        // Money that came in less the net book values given up.
        const [a = NaN, p = NaN, c = NaN, got = NaN, paid = NaN, cost = NaN] = col(q, 1);
        const v = got - (a - p) + (c - paid) - cost;
        expect(q.prompt.text.includes('loss')).toBe(v < 0);
        return Math.abs(v);
      },
      'A46.cash-received-for-the-assets': (q) => {
        const [a = NaN, , stock = NaN, cost = NaN, loss = NaN] = col(q, 1);
        return a - (loss - cost) - stock;
      },
      'A46.loss-with-items-outside-the-books': (q) => {
        const [assets = NaN, all = NaN, got = NaN] = col(q, 1);
        const [debt = NaN, stock = NaN, extra = NaN, claim = NaN] = rs(q);
        // Loss on what was sold, and on the stock given away, less the two small gains.
        return Math.round(assets - stock - got + (stock - debt) - ((all - debt) * (pc(q)[0] ?? NaN)) / 100 - extra + claim);
      },
      'A46.expenses-borne-for-a-fixed-sum': (q) => (q.prompt.text.includes('the firm pays them') ? (rs(q)[0] ?? NaN) - (rs(q)[1] ?? NaN) : (rs(q)[0] ?? NaN)),
      'A46.final-payment-to-a-partner': (q) => {
        const names = [...(/^(\w+), (\w+) and (\w+)/.exec(q.prompt.text) ?? [])].slice(1);
        const s = shares(ratio(q))[names.indexOf(/does (\w+)/.exec(q.prompt.text)?.[1] ?? '')] ?? NaN;
        const [k = NaN, cur = NaN, res = NaN, loss = NaN, stock = NaN, debt = NaN] = col(q, 1);
        return Math.round(k - cur + res * s - loss * s - stock + debt);
      },
      'A46.share-of-the-deficiency': (q) => Math.round(((rs(q)[0] ?? NaN) / ((rs(q)[1] ?? NaN) + (rs(q)[2] ?? NaN))) * (rs(q)[1] ?? NaN)),
      'A46.fixed-or-fluctuating-capitals': (q) => {
        const [x = NaN, y = NaN, res = NaN, gap = NaN] = rs(q);
        const s = shares(ratio(q));
        const add = q.conventions.some((c) => c.includes('fluctuating')) ? res : 0;
        const a = x + add * (s[0] ?? NaN);
        return Math.round((gap * a) / (a + y + add * (s[1] ?? NaN)));
      },
      'A46.solvent-partner-with-a-debit-balance': (q) => {
        const c = col(q, 1);
        expect((q.prompt.tables?.[0]?.rows ?? []).map((r) => r[2])).toEqual(['Credit', 'Credit', 'Debit', 'Debit']);
        const gap = (c[3] ?? NaN) + (rs(q)[0] ?? NaN) * (shares(ratio(q))[3] ?? NaN) - (rs(q)[1] ?? NaN);
        return Math.round((gap * (c[0] ?? NaN)) / ((c[0] ?? NaN) + (c[1] ?? NaN)));
      },
      'A46.payment-to-a-solvent-partner': (q) => {
        const [a = NaN, b = NaN, c = NaN] = col(q, 1);
        const s = shares(ratio(q));
        const [estate = NaN, loss = NaN] = rs(q);
        // All the cash of the firm: capitals less loss, plus what comes in; the other solvent partner takes the rest.
        const cash = a + b + c - loss + estate + loss * ((s[0] ?? 0) + (s[1] ?? 0));
        return Math.round((cash * a) / (a + b));
      },
      'A46.deficiency-shared-by-agreement': (q) => {
        const [loss = NaN, gap = NaN, k = NaN] = rs(q);
        const [x = NaN, y = NaN, z = NaN] = ratio(q);
        return Math.round(k - ((loss - (loss * z) / (x + y + z) + gap) * x) / (x + y));
      },
      'A46.creditors-paid-in-part': (q) => {
        const [cash = NaN, got = NaN, cost = NaN, trade = NaN, loan = NaN] = col(q, 1);
        return Math.round(trade * ((cash + got - cost) / (trade + loan)));
      },
      'A46.loss-of-the-creditors': (q) => {
        const free = S((q.prompt.tables?.[0]?.rows ?? []).map((r) => Math.max(0, n(r[1]) - n(r[2]))));
        return (rs(q)[0] ?? NaN) - ((rs(q)[1] ?? NaN) - (rs(q)[2] ?? NaN) + free);
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const g = build<McqQuestion>(templates, 'A46.how-the-firm-ends', seed);
      if (/sues|judge/.test(g.prompt.text)) expect(answerOf(g), g.prompt.text).toContain('court');
      const p = build<McqQuestion>(templates, 'A46.where-is-it-entered-on-dissolution', seed);
      if (/reserve|Profit and Loss/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('Capital');
      // The event of section 42: with only one solvent partner left, section 41 would apply.
      if (/declared insolvent/.test(g.prompt.text)) expect(g.prompt.text).toMatch(/One of four partners/);
      if (/received|provision|takes over/.test(p.prompt.text)) expect(answerOf(p), p.prompt.text).toContain('Credit side');
    }
  });
});
