import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R09';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const CR = 1e7;
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const crore = (q: McqQuestion, re = /₹ (\d+) crore/) => cap(q, re) * CR;
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const pct = (x: number) => `${x.toFixed(2)}%`;
const months = (x: number) => `${x} month${x === 1 ? '' : 's'}`;
/** Start and end of an agreement '3 × 9'. */
const span = (q: McqQuestion) => /(\d+) × (\d+)/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number];
/** Grows a sum at a yearly rate over months, with simple interest. */
const grow = (sum: number, rate: number, m: number) => sum + (sum * rate * m) / 1200;
/** Finds the rate for which a rising function gives nil. */
const solve = (f: (r: number) => number) => { let [lo, hi] = [0, 60]; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return lo; };
const size = (q: McqQuestion, re: RegExp) => { const m = re.exec(q.prompt.text)!; return Number(m[1]) * (m[2] === 'crore' ? CR : 1e5); };

describe('R09 Forward rate agreements and interest rate futures: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R09.read-the-name-of-an-agreement': (q) => { const [a, b] = span(q); const [f, r] = pc(q) as [number, number]; return `Starts in ${months(a)}, runs for ${months(b - a)}; ${r > f ? 'the bank pays' : 'the firm pays'}`; },
      'R09.right-side-of-the-quote': (q) => {
        const [, need, a, len] = /will (need a loan|place money) in (\d+) months?, for (\d+)/.exec(q.prompt.text)!;
        const r = table(q).rows.find((x) => x[0] === `${a} × ${Number(a) + Number(len)}`)!;
        expect(n(r[1])).toBeLessThan(n(r[2]));
        return need === 'need a loan' ? `Buy ${r[0]} at ${r[2]}` : `Sell ${r[0]} at ${r[1]}`;
      },
      'R09.forward-rate-out-of-two-rates': (q) => {
        const [a, b] = [cap(q, /for (\d+) month/), cap(q, /money for (\d+) months costs/)];
        const [s, l] = pc(q) as [number, number];
        expect(span(q)).toEqual([a, b]);
        return solve((r) => grow(grow(1, s, a), r, b - a) - grow(1, l, b));
      },
      'R09.cost-of-a-short-loan-with-an-agreement': (q) => { const [a, b] = span(q); const [s, f] = pc(q) as [number, number]; return solve((r) => grow(1, r, b) - grow(grow(1, s, a), f, b - a)); },
      'R09.extra-interest-that-is-made-good': (q) => {
        const [a, b] = span(q);
        const [f, r] = pc(q) as [number, number];
        const [, who, bank] = /^(.*?) has bought .*? from (.*?)\. On/.exec(q.prompt.text)!;
        return `${r > f ? bank : who} owes ${inr(Math.abs(grow(crore(q), r, b - a) - grow(crore(q), f, b - a)))}`;
      },
      'R09.settlement-sum-of-an-agreement': (q) => {
        const [f, r] = pc(q) as [number, number];
        const [N, d] = [crore(q), cap(q, /has (\d+) days/)];
        const [, who, side, bank] = /^(.*?) has (bought|sold) .*?% (?:from|to) (.*?)\. The/.exec(q.prompt.text)!;
        // The buyer borrows N less the sum at the reference rate and must owe N with interest at the agreed rate.
        const sum = N - (N * (1 + (f * d) / 36500)) / (1 + (r * d) / 36500);
        const buyer = side === 'bought' ? who : bank;
        const seller = side === 'bought' ? bank : who;
        return `${sum > 0 ? seller : buyer} pays ${inr(Math.abs(sum))}`;
      },
      'R09.reference-rate-behind-a-settlement': (q) => {
        const [a, b] = span(q);
        const f = pc(q)[0]!;
        const paid = Number(/₹ ([\d,]+)\. What/.exec(q.prompt.text)![1]!.replace(/,/g, '')) * (/Bank paid/.test(q.prompt.text) ? 1 : -1);
        return solve((r) => grow(crore(q) - paid, r, b - a) - grow(crore(q), f, b - a));
      },
      'R09.rate-of-a-loan-that-was-fixed-ahead': (q) => { const [f, m, r] = pc(q) as [number, number, number]; return r + m - (r - f); },
      'R09.interest-on-a-deposit-fixed-ahead': (q) => {
        const [f, r, less] = pc(q) as [number, number, number];
        const on = (x: number) => (crore(q) * x * cap(q, /has (\d+) days/)) / 36500;
        return on(r - less) + on(f - r);
      },
      'R09.debt-when-the-settlement-lowers-the-loan': (q) => {
        const [a, b] = span(q);
        const [f, r, m] = pc(q) as [number, number, number];
        const N = crore(q);
        const loan = grow(N, f, b - a) / (1 + (r * (b - a)) / 1200);
        return grow(Math.round(loan), r + m, b - a);
      },
      'R09.steps-to-a-riskless-profit': (q) => {
        const [a, b] = span(q);
        const [s, l, f] = pc(q) as [number, number, number];
        const long = grow(1, l, b) > grow(grow(1, s, a), f, b - a);
        return long ? `Buy the agreement, borrow for ${months(a)}, lend for ${months(b)}` : `Sell the agreement, borrow for ${months(b)}, lend for ${months(a)}`;
      },
      'R09.riskless-profit-from-a-wrong-rate': (q) => { const [a, b] = span(q); const [s, l, f] = pc(q) as [number, number, number]; return Math.abs(grow(crore(q), l, b) - grow(grow(crore(q), s, a), f, b - a)); },
      'R09.one-long-loan-or-two-short-ones': (q) => {
        const [a, b] = span(q);
        const [l, s, f] = pc(q) as [number, number, number];
        const two = Math.round(solve((r) => grow(1, r, b) - grow(grow(1, s, a), f, b - a)) * 100) / 100;
        return `${two < l ? 'Two loans' : 'One loan'}, cheaper by ${pct(Math.abs(two - l))} a year`;
      },
      'R09.what-a-futures-price-says': (q) => { const [, p, now] = /bought at ([\d.]+)\. .*? now ([\d.]+)\./.exec(q.prompt.text)!.map(Number) as [number, number, number]; return `${pct(100 - now)}, and the buyer has a ${now > p ? 'gain' : 'loss'}`; },
      'R09.worth-of-one-tick': (q) => (size(q, /for ₹ (\d+) (lakh|crore)/) * Number(/by (0\.\d+)/.exec(q.prompt.text)![1]) * cap(q, /for (\d+) month/)) / 1200,
      'R09.result-of-a-position-in-rate-futures': (q) => {
        const [, side, k, p, end] = /(sells|buys) (\d+) .*? at ([\d.]+)\. Each .*? at ([\d.]+)\. What/.exec(q.prompt.text)!;
        const up = (Number(end) - Number(p)) * (side === 'buys' ? 1 : -1);
        return `${up > 0 ? 'Gain' : 'Loss'} of ${inr((Number(k) * size(q, /for ₹ (\d+) (lakh|crore)/) * Math.abs(up)) / 400)}`;
      },
      'R09.contracts-for-a-hedge': (q) => {
        const borrow = q.prompt.text.includes('will borrow');
        const [N, m, c] = [crore(q), cap(q, /for (\d+) months next/), size(q, /stands for ₹ (\d+) (lakh|crore)/)];
        // One point of interest on the sum against one point on a contract.
        return `${borrow ? 'Sell' : 'Buy'} ${((N * m) / 1200) / (c / 400)} contracts`;
      },
      'R09.cost-of-a-loan-hedged-with-futures': (q) => {
        const [m, , r1] = pc(q) as [number, number, number];
        const [p0, p1] = [cap(q, /futures at (\d+\.\d+)/), cap(q, /closed at (\d+\.\d+)/)];
        // Aim plus the basis of the last day.
        return 100 - p0 + m + (r1 - (100 - p1));
      },
      'R09.what-the-buyer-pays-for-a-delivered-bond': (q) => {
        const face = size(q, /face value of ₹ (\d+) (lakh|crore)/);
        const c = pc(q)[0]!;
        return (face / 100) * (cap(q, /price of (\d+\.\d+)/) * cap(q, /factor is (\d+\.\d+)/) + (c * cap(q, /paid (\d) month/)) / 12);
      },
      'R09.cheapest-bond-to-deliver': (q) => {
        const F = cap(q, /futures is (\d+\.\d+)/);
        let best = ['', Infinity] as [string, number];
        for (const r of table(q).rows) { const c = Number(r[2]) - F * Number(r[3]); if (c < best[1]) best = [r[0]!, c]; }
        return `${best[0]}, at a cost of ₹ ${best[1].toFixed(2)}`;
      },
      'R09.conversion-factor-of-a-bond': (q) => {
        const [y, c] = pc(q) as [number, number];
        const h = cap(q, /exactly (\d+) years/) * 2;
        let v = 1;
        for (let t = 0; t < h; t++) v = (v + 0) / (1 + y / 200);
        const ann = (1 - v) / (y / 200);
        const r = table(q).rows[0]!.map(Number);
        expect(Math.abs(r[0]! - ann)).toBeLessThan(0.00006);
        expect(Math.abs(r[1]! - v)).toBeLessThan(0.00006);
        return (c / 200) * r[0]! + r[1]!;
      },
      'R09.contracts-to-protect-a-stock-of-bonds': (q) => (Number(/value of ₹ ([\d.,]+) crore/.exec(q.prompt.text)![1]!.replace(/,/g, '')) * 100 * cap(q, /factor of (\d+\.\d+)/)) / cap(q, /value of ₹ (\d+) lakh/),
    },
  });
  intermediateChecks(templates, pack);

  it('directions go both ways', () => {
    const share = (id: string, test: (q: McqQuestion) => boolean) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter(test).length / 200;
    for (const [id, test] of [
      ['R09.read-the-name-of-an-agreement', (q) => /bank pays/.test(answerOf(q))],
      ['R09.right-side-of-the-quote', (q) => /^Buy/.test(answerOf(q))],
      ['R09.extra-interest-that-is-made-good', (q) => /Bank owes/.test(answerOf(q))],
      ['R09.settlement-sum-of-an-agreement', (q) => /Bank pays/.test(answerOf(q))],
      ['R09.steps-to-a-riskless-profit', (q) => /^Buy/.test(answerOf(q))],
      ['R09.one-long-loan-or-two-short-ones', (q) => /^Two/.test(answerOf(q))],
      ['R09.what-a-futures-price-says', (q) => /gain/.test(answerOf(q))],
      ['R09.result-of-a-position-in-rate-futures', (q) => /^Gain/.test(answerOf(q))],
      ['R09.contracts-for-a-hedge', (q) => /^Sell/.test(answerOf(q))],
    ] as [string, (q: McqQuestion) => boolean][]) {
      expect(share(id, test), id).toBeGreaterThan(0.25);
      expect(share(id, test), id).toBeLessThan(0.75);
    }
  });

  it('the cheapest bond is often not the one with the lowest price', () => {
    let low = 0;
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'R09.cheapest-bond-to-deliver', s);
      const first = [...table(q).rows].sort((a, b) => Number(a[2]) - Number(b[2]))[0]![0]!;
      if (answerOf(q).startsWith(first)) low += 1;
    }
    expect(low).toBeLessThan(80);
  });
});
