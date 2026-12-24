import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C32.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C32';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const result = (x: number) => `${x > 0 ? 'Profit' : 'Loss'} of ${inr(x)}`;
const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => n(c)));
/** Sell rupee by rupee along the products, best ratio first. */
const ranked = (q: McqQuestion) => rows(q).map((r) => ({ s: r[1]!, r: r[2]! / 100 })).sort((a, b) => b.r - a.r);

describe('C32 break-even with several products, steps and charts: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C32.average-contribution-of-a-mix': (q) => {
        // 1,000 units: total sales less total variable cost.
        const [s, v] = [1, 2].map((c) => rows(q).reduce((t, r) => t + r[c]! * r[3]! * 10, 0)) as [number, number];
        return (s - v) / 1000;
      },
      'C32.total-units-for-a-profit': (q) => {
        const units = n(answerOf(q));
        const ratio = /ratio (\d+):(\d+):(\d+)/.exec(q.prompt.text)!.slice(1).map(Number);
        const size = ratio.reduce((a, b) => a + b, 0);
        const [fixed = NaN, profit = NaN] = rs(q);
        expect(rows(q).reduce((t, r, i) => t + (units * ratio[i]! * r[1]!) / size, 0) - fixed).toBeCloseTo(profit, 6);
        return units;
      },
      'C32.units-that-cover-their-own-cost': (q) => {
        const [price, variable, own] = rows(q).map((r) => r[1]!) as [number, number, number];
        const u = n(answerOf(q));
        expect(u * price).toBe(u * variable + own);
        return u;
      },
      'C32.mix-with-own-and-common-cost': (q) => {
        const x = n(answerOf(q));
        const y = (x * cap(q, /ratio \d+:(\d+)/)) / cap(q, /ratio (\d+):/);
        const profit = x * at(q, 'Contribution per unit', 1) + y * at(q, 'Contribution per unit', 2) - at(q, 'Fixed cost of its own a year', 1) - at(q, 'Fixed cost of its own a year', 2);
        expect(profit).toBeCloseTo(rs(q)[0]!, 6);
        return x;
      },
      'C32.result-when-the-mix-drifts': (q) => {
        // Fixed cost is the contribution of the planned mix.
        const [p, r, a, b] = pc(q) as [number, number, number, number];
        const [cp, cq] = rs(q) as [number, number];
        const units = cap(q, /planned to sell ([\d,]+)/);
        const fixed = units * (p / 100) * cp + units * (r / 100) * cq;
        return result(units * (a / 100) * cp + units * (b / 100) * cq - fixed);
      },
      'C32.units-of-the-better-product': (q) => {
        const [d, s, fixed, profit] = rs(q) as [number, number, number, number];
        const x = n(answerOf(q));
        expect(x * d + (cap(q, /sell ([\d,]+) units/) - x) * s - fixed).toBe(profit);
        return x;
      },
      'C32.passengers-for-one-more-bus': (q) => {
        const [hire, driver, ticket, meal] = rs(q) as [number, number, number, number];
        const x = n(answerOf(q));
        expect(x).toBeLessThan(cap(q, /buses of (\d+) seats/));
        expect(x * ticket - x * meal - hire - driver).toBe(0);
        return x;
      },
      'C32.break-even-past-the-step': (q) => {
        const [price, variable, one, more] = rs(q) as [number, number, number, number];
        const limit = cap(q, /can make ([\d,]+) units a year/);
        const x = n(answerOf(q));
        // One full shift still makes a loss; the answer needs the second shift and just breaks even.
        expect(limit * (price - variable)).toBeLessThan(one);
        expect(x).toBeGreaterThan(limit);
        expect(x).toBeLessThanOrEqual(2 * limit);
        expect(x * price).toBe(x * variable + one + more);
        return x;
      },
      'C32.every-break-even-point': (q) => {
        const [price, variable] = rs(q) as [number, number];
        const table = q.prompt.tables![0]!.rows;
        const caps = table.map((r) => Number(/([\d,]+)$/.exec(r[0]!)![1]!.replace(/,/g, '')));
        const found: number[] = [];
        // Walk along every output in tens and note where the result is nil.
        for (let u = 10; u <= caps[2]!; u += 10) {
          const i = caps.findIndex((c) => u <= c);
          if (u * price - u * variable === n(table[i]![1])) found.push(u);
        }
        const text = found.map((u) => u.toLocaleString('en-IN'));
        return text.length === 1 ? `At ${text[0]} units only` : `At ${text.slice(0, -1).join(', ')} and ${text.at(-1)} units`;
      },
      'C32.output-that-restores-the-profit': (q) => {
        const [price, variable, fixed, step, more] = rs(q) as [number, number, number, number, number];
        const day = cap(q, /can make ([\d,]+) units/);
        const x = n(answerOf(q));
        expect(x * price - x * variable - (x - day) * more - fixed - step).toBe(day * (price - variable) - fixed);
        return x;
      },
      'C32.break-even-with-overtime-units': (q) => {
        const [price, variable, more, fixed] = rs(q) as [number, number, number, number];
        const first = cap(q, /first ([\d,]+) units/);
        const x = n(answerOf(q));
        expect(x).toBeGreaterThan(first);
        expect(x * price - first * variable - (x - first) * (variable + more)).toBe(fixed);
        return x;
      },
      'C32.units-for-a-profit-in-two-markets': (q) => {
        const [price, cut, freight, variable, fixed, profit] = rs(q) as [number, number, number, number, number, number];
        const home = cap(q, /at most ([\d,]+) units/);
        const x = n(answerOf(q));
        expect(home * price + (x - home) * (price - cut - freight) - x * variable - fixed).toBe(profit);
        return x;
      },
      'C32.height-of-the-profit-path': (q) => {
        const [a, b] = ranked(q) as [{ s: number; r: number }, { s: number; r: number }];
        return result(Math.round(a.s * a.r + b.s * b.r - rs(q)[0]!));
      },
      'C32.where-the-path-meets-the-axis': (q) => {
        const x = n(answerOf(q));
        const [a, b] = ranked(q) as [{ s: number; r: number }, { s: number; r: number }];
        expect(x).toBeGreaterThan(a.s);
        expect(a.s * a.r + (x - a.s) * b.r).toBeCloseTo(rs(q)[0]!, 4);
        return x;
      },
      'C32.reading-a-contribution-chart': (q) => {
        const [v, t, s] = rs(q) as [number, number, number];
        const units = cap(q, /output of ([\d,]+) units/);
        const x = n(answerOf(q));
        expect((x / units) * s).toBeCloseTo(t - v + (x / units) * v, 4);
        return x;
      },
      'C32.sales-at-which-two-firms-agree': (q) => {
        const x = n(answerOf(q));
        const profit = (c: number) => x - (x * at(q, 'Variable cost', c)) / at(q, 'Sales', c) - at(q, 'Fixed cost', c);
        expect(profit(1)).toBeCloseTo(profit(2), 4);
        return x;
      },
      'C32.which-firm-after-demand-moves': (q) => {
        const f = 1 + (/below budget/.test(q.prompt.text) ? -1 : 1) * (pc(q)[0]! / 100);
        const profit = (c: number) => f * at(q, 'Sales', c) - f * at(q, 'Variable cost', c) - at(q, 'Fixed cost', c);
        const gap = profit(1) - profit(2);
        return `${gap > 0 ? 'Himgiri Ltd' : 'Dakshin Ltd'}, by ${inr(gap)}`;
      },
      'C32.how-far-before-the-profit-goes': (q) => {
        const x = n(answerOf(q)) / 100;
        const [s, v, f, p] = ['Sales', 'Variable cost', 'Fixed cost', 'Profit'].map((l) => at(q, l)) as [number, number, number, number];
        const t = q.prompt.text;
        const left = /units sold/.test(t) ? (s - v) * (1 - x) - f : /selling price/.test(t) ? s * (1 - x) - v - f : /variable cost per unit/.test(t) ? s - v * (1 + x) - f : s - v - f * (1 + x);
        // The profit is gone, but for the rounding of the percentage.
        expect(Math.abs(left)).toBeLessThanOrEqual(0.0000501 * s);
        expect(cellOf(q, 'Profit')).toBe(inr(p));
        return n(answerOf(q));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('answers with a direction, and the kinds of answer, all come up', () => {
    const spread = (id: string, of: (s: string) => string, least: number, kinds: number) => {
      const got = Array.from({ length: 200 }, (_, i) => of(answerOf(build<McqQuestion>(templates, id, i + 1))));
      const counts = [...new Set(got)].map((x) => got.filter((y) => y === x).length);
      expect(counts.length, id).toBeGreaterThanOrEqual(kinds);
      expect(Math.min(...counts), `${id}: ${counts.join(' ')}`).toBeGreaterThanOrEqual(least);
    };
    spread('C32.result-when-the-mix-drifts', (s) => s.split(' ')[0]!, 40, 2);
    spread('C32.height-of-the-profit-path', (s) => s.split(' ')[0]!, 30, 2);
    spread('C32.which-firm-after-demand-moves', (s) => s.split(',')[0]!, 40, 2);
    spread('C32.every-break-even-point', (s) => String((s.match(/\d[\d,]*\d/g) ?? []).length), 10, 3);
  });

  it('a slip in the size of a drift keeps the true direction', () => {
    let seen = 0;
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'C32.result-when-the-mix-drifts', s);
      for (const e of q.errors.filter((x) => /^Took the difference/.test(x.mistake) && !/direction/.test(x.mistake))) {
        seen++;
        expect(q.options.find((o) => o.id === e.value)!.text.split(' ')[0], `seed ${s}`).toBe(answerOf(q).split(' ')[0]);
      }
    }
    expect(seen).toBeGreaterThan(20);
  });
});
