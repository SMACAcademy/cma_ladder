import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A55.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A55';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const note = (q: McqQuestion, re: RegExp) => n(re.exec(q.conventions.join(' '))?.[1]);
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;

describe('A55 insurance claim for loss of stock: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A55.rate-from-last-year': (q) => {
        // Both sides of the Trading Account.
        const gross = at(q, 'Sales') + at(q, 'Closing stock') - at(q, 'Opening stock') - at(q, 'Purchases') - at(q, 'Carriage inwards');
        return (100 * gross) / at(q, 'Sales');
      },
      'A55.gross-profit-from-a-mark-up': (q) => {
        const answer = n(answerOf(q));
        const cost = (rs(q)[0] as number) - answer;
        expect(answer / cost).toBeCloseTo((pc(q)[0] as number) / 100, 9);
        return answer;
      },
      'A55.stock-on-the-date-of-fire': (q) => {
        const gross = (at(q, 'Sales') * (pc(q)[0] as number)) / 100;
        return at(q, 'Stock on 1 April') + at(q, 'Purchases') + at(q, 'Carriage inwards') + gross - at(q, 'Sales');
      },
      'A55.cost-of-sales-with-a-cut-price': (q) => {
        const [m, d] = pc(q) as [number, number];
        const [all, cut] = rs(q) as [number, number];
        const cost = 100 / (100 + m);
        return (all - cut) * cost + (cut * 100 * cost) / (100 - d);
      },
      'A55.purchases-put-right': (q) => {
        const out = /lorry|Machine|taken by the owner|samples|returned to suppliers/;
        return rows(q).reduce((s, r) => s + (out.test(r[0] as string) ? -1 : 1) * n(r[1]), 0);
      },
      'A55.sales-put-right': (q) => {
        const out = /on approval|van|sent back|still in the godown/;
        return rows(q).reduce((s, r) => s + (out.test(r[0] as string) ? -1 : 1) * n(r[1]), 0);
      },
      'A55.stock-with-goods-on-approval': (q) => {
        const [back, away] = rs(q) as [number, number];
        const k = 1 - note(q, /profit is (\d+)%/) / 100;
        const [open, bought, sales] = rows(q).map((r) => n(r[1])) as [number, number, number];
        const owned = open + bought - (sales - back - away) * k;
        return owned - away * k;
      },
      'A55.effect-of-a-missed-item': (q) => {
        const a = rs(q)[0] as number;
        const k = 1 - note(q, /profit is (\d+)%/) / 100;
        const t = q.prompt.text;
        // What the assistant's stock is, less what it should be.
        const gap = /still on the way/.test(t) || /for home use/.test(t) ? a : /invoice was not entered/.test(t) ? -a : /weighing machine/.test(t) ? -a * k : /cashier/.test(t) ? a * k : /sent back goods/.test(t) ? -a * k : NaN;
        return `${gap > 0 ? 'Too high' : 'Too low'} by ${inr(Math.abs(gap))}`;
      },
      'A55.stock-taken-back-to-cost': (q) => {
        const cost = n(answerOf(q));
        const p = (pc(q)[0] as number) / 100;
        expect(/above cost/.test(q.prompt.text) ? cost + cost * p : cost - cost * p).toBeCloseTo(rs(q)[0] as number, 4);
        return cost;
      },
      'A55.rate-when-stock-is-not-at-cost': (q) => {
        const [first, last] = [...q.prompt.text.matchAll(/(\d+)% (above|below) cost/g)].map((m) => 100 + (m[2] === 'above' ? n(m[1]) : -n(m[1]))) as [number, number];
        const [open, bought, sales, close] = rows(q).map((r) => n(r[1])) as [number, number, number, number];
        const sold = (open * 100) / first + bought - (close * 100) / last;
        return 100 - (100 * sold) / sales;
      },
      'A55.stock-figure-with-slow-goods': (q) => {
        const [book, cost, down] = rs(q) as [number, number, number];
        return /to find the usual rate/.test(q.prompt.text) ? book + (cost - down) : book - down;
      },
      'A55.usual-rate-without-slow-goods': (q) => {
        const [cost, got] = rs(q) as [number, number];
        const [open, bought, sales, close] = rows(q).map((r) => n(r[1])) as [number, number, number, number];
        return 100 * (1 - (open + bought - close - cost) / (sales - got));
      },
      'A55.stock-at-fire-with-slow-goods': (q) => {
        const [, down, got, left] = rs(q) as [number, number, number, number];
        const [open, bought, sales] = rows(q).map((r) => n(r[1])) as [number, number, number];
        const gross = ((sales - got) * note(q, /earn (\d+)%/)) / 100;
        return open - down + bought + gross - (sales - got) + left;
      },
      'A55.rate-after-prices-change': (q) => {
        const t = q.prompt.text;
        const a = /selling prices rose by/.test(t) ? cap(q, /selling prices rose by (\d+)%/) : 0;
        const b = /cost of goods rose by/.test(t) ? cap(q, /cost of goods rose by (\d+)%/) : 0;
        return 100 * (1 - ((1 - (pc(q)[0] as number) / 100) * (1 + b / 100)) / (1 + a / 100));
      },
      'A55.stock-at-this-years-cost': (q) => {
        const [r, b, a] = pc(q) as [number, number, number];
        const [open, bought, sales] = rows(q).map((x) => n(x[1])) as [number, number, number];
        const newRate = 1 - ((1 - r / 100) * (1 + b / 100)) / (1 + a / 100);
        return open * (1 + b / 100) + bought + sales * newRate - sales;
      },
      'A55.claim-under-the-policy': (q) => {
        const [value, saved, insured] = rs(q) as [number, number, number];
        return insured >= value ? value - saved : ((value - saved) * insured) / value;
      },
      'A55.claim-with-damaged-goods-saved': (q) => {
        const [value, sound, , worth, insured] = rs(q) as [number, number, number, number, number];
        return insured - ((sound + worth) * insured) / value;
      },
      'A55.loss-the-trader-bears': (q) => {
        const [value, insured, saved] = rs(q) as [number, number, number];
        return ((value - insured) * (value - saved)) / value;
      },
      'A55.claim-for-a-second-fire': (q) => {
        const insured = rs(q)[0] as number;
        const [v1, s1, v2, s2] = [at(q, 'First'), at(q, 'First', 2), at(q, 'Second'), at(q, 'Second', 2)];
        // What is left of the policy is the insured share of the goods saved in the first fire.
        const left = (insured * s1) / v1;
        expect(left).toBeLessThan(v2);
        return ((v2 - s2) * left) / v2;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a stock policy is sometimes full and sometimes not', () => {
    const full = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'A55.claim-under-the-policy', i + 1)).filter((q) => (rs(q)[2] as number) >= (rs(q)[0] as number)).length;
    expect(full).toBeGreaterThan(25);
    expect(full).toBeLessThan(120);
  });

  it('keyed adjustments agree with words in the scene', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'A55.what-to-adjust', seed);
      const t = q.prompt.text;
      const want = /railway station|cupboard|took goods home|handed out free|went back to the supplier/.test(t) ? 'Deduct it from purchases' : /counting machine|on approval|seller’s risk/.test(t) ? 'Deduct it from sales' : /two days later|added up short/.test(t) ? 'Add it to purchases' : 'Leave the account as it is';
      expect(answerOf(q), t).toBe(want);
    }
  });
});
