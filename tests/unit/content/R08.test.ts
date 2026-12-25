import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R08.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R08';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const CR = 1e7;
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const crore = (q: McqQuestion, re = /₹ (\d+) crore/) => cap(q, re) * CR;
const inr = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const pct = (x: number) => `${x.toFixed(2)}%`;
/** '+ 0.40%' and '− 0.40%' with their signs; a bare name is nil. */
const margin = (s: string) => { const m = /([−+]) ([\d.]+)%/.exec(s); return m ? (m[1] === '−' ? -1 : 1) * Number(m[2]) : 0; };
const over = (x: number) => (Math.abs(x) < 1e-9 ? 'reference rate' : `reference rate ${x < 0 ? '−' : '+'} ${pct(Math.abs(x))}`);
/** The two borrowers of an offers table: fixed rate and margin of each. */
const offers = (q: McqQuestion) => table(q).rows.map((r) => ({ name: r[0]!, fixed: n(r[1]), over: margin(r[2]!) })) as [{ name: string; fixed: number; over: number }, { name: string; fixed: number; over: number }];
const factors = (q: McqQuestion) => table(q).rows.map((r) => Number(r[1]));

describe('R08 Interest rate and credit default swaps: templates', () => {
  templateSuite(templates, {
    atLeast: 27,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R08.whole-gain-from-relative-cost': (q) => { const [a, b] = offers(q); return Math.abs(b.fixed - a.fixed - (b.over - a.over)); },
      'R08.who-borrows-where-before-a-swap': (q) => {
        const [a, b] = offers(q);
        const d = b.fixed - a.fixed - (b.over - a.over);
        return `${a.name} ${d > 0 ? 'fixed' : 'floating'}, ${b.name} ${d > 0 ? 'floating' : 'fixed'}, saving ${pct(Math.abs(d))}`;
      },
      'R08.cost-after-the-gain-is-shared': (q) => {
        const [a, b] = offers(q);
        const [, x, y] = /ratio (\d+):(\d+)/.exec(q.prompt.text)!.map(Number) as [number, number, number];
        const fee = cap(q, /bank gets ([\d.]+)%/) || 0;
        const left = Math.abs(b.fixed - a.fixed - (b.over - a.over)) - fee;
        const who = q.prompt.text.includes(`loan cost ${a.name}`) ? a : b;
        const wants = new RegExp(`${who.name} (?:wants )?a (floating|fixed) rate`).exec(q.prompt.text)![1];
        const share = (left * (who === a ? x : y)) / (x + y);
        return wants === 'floating' ? over(who.over - share) : pct(who.fixed - share);
      },
      'R08.saving-in-a-swap-of-three': (q) => {
        const c = table(q).rows.map((r) => r.slice(1).map((s) => Number(/([\d.]+)%/.exec(s)![1])));
        let least = Infinity;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) least = Math.min(least, c[0]![i]! + c[1]![j]! + c[2]![3 - i - j]!);
        return (c[0]![0]! + c[1]![1]! + c[2]![2]! - least) / 3;
      },
      'R08.fixed-cost-of-a-floating-loan-with-a-swap': (q) => { const [m, , s] = pc(q) as [number, number, number]; return m + s; },
      'R08.fixed-rate-that-the-bank-has-to-pay': (q) => {
        const [a, b] = offers(q);
        const keep = cap(q, /keeps ([\d.]+)%/);
        const each = (b.fixed - a.fixed - (b.over - a.over) - keep) / 2;
        // The bank gets from one what it pays to the other, and its margin on top.
        const toA = a.fixed - a.over + each;
        const fromB = b.fixed - b.over - each;
        expect(fromB - toA).toBeCloseTo(keep, 9);
        return q.prompt.text.includes(`pay to ${a.name}`) ? toA : fromB;
      },
      'R08.yearly-income-of-the-bank-in-the-middle': (q) => { const [y, x, m] = pc(q) as [number, number, number]; return (crore(q) * (y - x + m)) / 100; },
      'R08.what-is-left-after-paying-for-protection': (q) => { const [y, g] = pc(q) as [number, number]; return (y - g) * 100 - cap(q, /costs (\d+) basis/); },
      'R08.income-of-an-investor-after-a-swap': (q) => { const [a, b] = pc(q) as [number, number]; return q.prompt.text.includes('expects lower rates') ? pct(a + b) : over(a - b); },
      'R08.net-payment-on-a-date': (q) => {
        const [fix, flo] = pc(q) as [number, number];
        const [, who, bank] = /^(.*?) has a swap with (.*?) on/.exec(q.prompt.text)!;
        return `${fix > flo ? who : bank} pays ${inr((crore(q) * Math.abs(fix - flo) * cap(q, /had (\d+) days/)) / 36500)}`;
      },
      'R08.interest-of-a-period-on-loan-and-swap': (q) => {
        const [m, fix, flo] = pc(q) as [number, number, number];
        const days = cap(q, /of (\d+) days/);
        return (crore(q) * (flo + m) * days) / 36500 + (crore(q) * (fix - flo) * days) / 36500;
      },
      'R08.net-payment-with-a-compounded-overnight-rate': (q) => {
        const rows = table(q).rows.map((r) => [n(r[1]), n(r[2])] as [number, number]);
        const start = crore(q);
        const end = rows.reduce((s, [d, r]) => s + (s * r * d) / 36500, start);
        expect([91, 92]).toContain(sum(rows.map((r) => r[0])));
        return (start * pc(q)[0]! * sum(rows.map((r) => r[0]))) / 36500 - (end - start);
      },
      'R08.value-of-a-running-swap': (q) => {
        const [fix, flo] = pc(q) as [number, number];
        const f = factors(q);
        expect(f.length).toBe(cap(q, /due in (\d) years/));
        // By the flows: known payment, then forward rates out of the factors, each less the fixed payment.
        const P = crore(q);
        const v = f.reduce((s, x, i) => s + (i === 0 ? (P * flo) / 100 : P * (f[i - 1]! / x - 1)) * x - ((P * fix) / 100) * x, 0);
        return `${v > 0 ? 'Gain' : 'Loss'} of ${inr(v)}`.replace('-', '');
      },
      'R08.value-of-the-floating-side': (q) => { const [set, now] = pc(q) as [number, number]; return (crore(q) * (1 + set / 200)) / (1 + (now * cap(q, /due in (\d)/)) / 1200); },
      'R08.fair-fixed-rate-of-a-new-swap': (q) => { const f = factors(q); expect(f.length).toBe(cap(q, /for (\d) years/)); return (100 * (1 - f.at(-1)!)) / sum(f); },
      'R08.sum-to-close-a-swap-early': (q) => {
        const [old, now] = pc(q) as [number, number];
        const [, who, bank] = /^(.*?) pays .*? fixed to (.*?) in/.exec(q.prompt.text)!;
        const t = cap(q, /and (\d) yearly/);
        const a = Math.round(sum(Array.from({ length: t }, (_, i) => (1 + now / 100) ** -(i + 1))) * 1000) / 1000;
        expect(q.prompt.text).toContain(`is ${a.toFixed(3)}.`);
        return `${old > now ? who : bank} pays ${inr(((crore(q) * Math.abs(old - now)) / 100) * a)}`;
      },
      'R08.premium-of-a-period-for-protection': (q) => (crore(q) * cap(q, /is (\d+) basis/) * cap(q, /of (\d+) days/)) / 3_650_000,
      'R08.cash-paid-after-a-credit-event': (q) => crore(q) - (crore(q) * pc(q)[0]!) / 100,
      'R08.what-each-party-has-after-settlement': (q) => {
        const [day, end] = pc(q) as [number, number];
        const N = crore(q) / CR;
        const c = (x: number) => `₹ ${Math.round(x * 100) / 100} crore`;
        const cash = q.prompt.text.includes('**cash settlement**');
        return `Pays ${c(cash ? N - (N * day) / 100 : N)}, ends with a loss of ${c(cash ? N - (N * day) / 100 : N - (N * end) / 100)}`;
      },
      'R08.loss-with-protection-for-a-part': (q) => {
        const [face, cover] = [crore(q), crore(q, /protection on ₹ (\d+)/)];
        const lost = (100 - pc(q)[0]!) / 100;
        return face * lost - cover * lost + (cover * cap(q, /at (\d+) basis/) * cap(q, /After (\d)/)) / 10_000;
      },
      'R08.spread-that-covers-the-expected-loss': (q) => { const [a, b] = pc(q) as [number, number]; return (cap(q, /costs (\d+) basis/) * (100 - b)) / (100 - a); },
    },
  });
  intermediateChecks(templates, pack);

  it('directions and verdicts go both ways', () => {
    const share = (id: string, test: (q: McqQuestion) => boolean) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter(test).length / 200;
    for (const [id, test] of [
      ['R08.net-payment-on-a-date', (q) => /Bank pays/.test(answerOf(q))],
      ['R08.sum-to-close-a-swap-early', (q) => /Bank pays/.test(answerOf(q))],
      ['R08.value-of-a-running-swap', (q) => answerOf(q).startsWith('Gain')],
      ['R08.what-each-party-has-after-settlement', (q) => q.prompt.text.includes('**cash')],
      ['R08.who-borrows-where-before-a-swap', (q) => /^\S+ \S+ fixed/.test(answerOf(q))],
      ['R08.fixed-rate-that-the-bank-has-to-pay', (q) => /Bank pay to/.test(q.prompt.text)],
    ] as [string, (q: McqQuestion) => boolean][]) {
      expect(share(id, test), id).toBeGreaterThan(0.25);
      expect(share(id, test), id).toBeLessThan(0.75);
    }
  });

  it('a running swap: the floating rate was set before the rates of today', () => {
    for (let s = 1; s <= 100; s++) {
      const q = build<McqQuestion>(templates, 'R08.value-of-a-running-swap', s);
      const market = 100 / Number(table(q).rows[0]![1]) - 100;
      expect(Math.abs(cap(q, /was set at ([\d.]+)%/) - market)).toBeGreaterThan(0.1);
      expect(q.prompt.text).toContain('a few days ago, and market rates have moved since');
    }
  });
});
