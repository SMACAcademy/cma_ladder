import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V27.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V27';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const col = (q: McqQuestion, c = 1) => rows(q).map((r) => n(r[c]));
const signed = (s: string | undefined) => (s!.startsWith('−') ? -1 : 1) * Number(s!.replace(/[^\d.]/g, ''));

describe('V27 ETFs, REITs and InvITs: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V27.premium-or-discount-to-nav': (q) => {
        const [price = NaN, nav = NaN] = rs(q);
        expect(q.prompt.text.includes('premium')).toBe(price > nav);
        return (100 * Math.abs(price - nav)) / nav;
      },
      'V27.yield-on-the-distributions': (q) => {
        const [a = NaN, b = NaN, c = NaN, d = NaN, , price = NaN] = rs(q);
        return (100 * (a + b + c + d)) / price;
      },
      'V27.cash-beside-the-basket-of-shares': (q) => cap(q, /: ([\d,]+) units at/) * rs(q)[0]! - rows(q).reduce((t, r) => t + n(r[1]) * n(r[2]), 0),
      'V27.tracking-difference-of-a-year': (q) => {
        const [[i0, i1], [n0, n1]] = [col(q, 1), col(q, 2)] as [[number, number], [number, number]];
        return 100 * (i1 / i0 - n1 / n0);
      },
      'V27.least-payment-through-two-layers': (q) => {
        const [a = NaN, b = NaN, cost = NaN] = rs(q);
        return (0.9 * (0.9 * a + 0.9 * b - cost)) / cap(q, /are (\d+) crore units/);
      },
      'V27.return-of-a-year-from-a-trust': (q) => {
        const [paid = NaN, pay = NaN, end = NaN] = rs(q);
        const start = paid / cap(q, /bought ([\d,]+) units/);
        return (100 * (pay + end - start)) / start;
      },
      'V27.net-asset-value-of-a-trust-unit': (q) => {
        const [, value = NaN, cash = NaN, debt = NaN, other = NaN, units = NaN] = col(q);
        return (value + cash - debt - other) / units;
      },
      'V27.gain-of-a-dealer-who-closes-the-gap': (q) => {
        const [nav = NaN, price = NaN, fixed = NaN] = rs(q);
        const units = cap(q, /lots of ([\d,]+),/) * cap(q, /gap for (\d+) lots/);
        const [buy, sell] = [Math.min(nav, price), Math.max(nav, price)];
        return Math.round(units * (sell - buy) - (units * price * pc(q)[0]!) / 100 - fixed * cap(q, /gap for (\d+) lots/));
      },
      'V27.tracking-error-from-four-quarters': (q) => {
        const d = rows(q).map((r) => signed(r[1]) - signed(r[2]));
        const m = d.reduce((a, b) => a + b, 0) / 4;
        return 2 * Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / 4);
      },
      'V27.largest-purchase-paid-by-debt': (q) => {
        const [assets = NaN, debt = NaN, cash = NaN] = rs(q);
        const x = (0.49 * assets - (debt - cash)) / 0.51;
        expect((debt - cash + x) / (assets + x)).toBeCloseTo(0.49, 9);
        return x;
      },
      'V27.what-the-price-says-about-the-buildings': (q) => {
        const [value = NaN, debt = NaN, price = NaN] = rs(q);
        return (100 * (value - debt - price * cap(q, /and (\d+) crore units/))) / value;
      },
      'V27.how-much-may-be-under-construction': (q) => {
        const [done = NaN, site = NaN, paper = NaN] = rs(q);
        const x = done / 0.8 - (done + site + paper);
        expect(done / (done + site + paper + x)).toBeCloseTo(0.8, 9);
        return x;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the method for the tracking error leaves no choice of divisor', () => {
    const q = build<McqQuestion>(templates, 'V27.tracking-error-from-four-quarters', 1);
    expect(JSON.stringify(q)).toMatch(/divide the sum of the squared deviations by 4, .* and not by 3\. .*standard deviation by the square root of 4/);
  });

  it('an ETF trades above and below its NAV, and payments beat a fall in price at times', () => {
    const [words, falls] = [new Set<string>(), new Set<boolean>()];
    for (let i = 1; i <= 60; i++) {
      words.add(/premium|discount/.exec(build<McqQuestion>(templates, 'V27.premium-or-discount-to-nav', i).prompt.text)![0]);
      const q = build<McqQuestion>(templates, 'V27.return-of-a-year-from-a-trust', i);
      falls.add(rs(q)[2]! < rs(q)[0]! / cap(q, /bought ([\d,]+) units/));
    }
    expect([words.size, falls.size]).toEqual([2, 2]);
  });
});
