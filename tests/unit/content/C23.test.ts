import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C23.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C23';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Where a straight profit line through two points crosses zero. */
const zero = (x1: number, p1: number, x2: number, p2: number) => x1 - (p1 * (x2 - x1)) / (p2 - p1);

describe('C23 cost, volume and profit: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C23.pv-ratio-per-unit': (q) => {
        const price = rs(q)[0] ?? NaN;
        return (100 * (price - (price * (pc(q)[0] ?? NaN)) / 100 - at(q, 'Direct material') - at(q, 'Direct wages'))) / price;
      },
      'C23.price-to-hold-the-ratio': (q) => {
        const [p = NaN, v = NaN, rise = NaN] = rs(q);
        return (v + rise) / (1 - (p - v) / p);
      },
      'C23.break-even-units': (q) => {
        const profit = (u: number) => u * at(q, 'Selling price') - u * (at(q, 'Variable production cost') + at(q, 'Variable selling cost')) - at(q, 'Fixed production overhead') - at(q, 'Fixed office and selling cost');
        return zero(0, profit(0), 1000, profit(1000));
      },
      'C23.break-even-sales': (q) => {
        const share = (pc(q)[0] ?? NaN) / 100;
        const [s, v, semi, f] = [at(q, 'Sales'), at(q, 'Variable cost'), at(q, 'Semi-variable cost'), at(q, 'Fixed cost')];
        return zero(0, -f - share * semi, s, s - v - semi - f);
      },
      'C23.units-for-a-profit': (q) => {
        const [price = NaN, f = NaN, p = NaN] = rs(q);
        return ((f + p) / (pc(q)[0] ?? NaN)) * (100 / price);
      },
      'C23.sales-for-a-profit-after-tax': (q) => {
        // The profit after tax is a straight line in sales too.
        const [r = NaN, t = NaN] = pc(q);
        const [f = NaN, after = NaN] = rs(q);
        const short = (s: number) => ((s * r) / 100 - f) * (1 - t / 100) - after;
        return zero(0, short(0), 1_000_000, short(1_000_000));
      },
      'C23.profit-as-a-share-of-sales': (q) => {
        const [p = NaN, v = NaN, f = NaN] = rs(q);
        const short = (u: number) => u * (p - v) - f - (u * p * (pc(q)[0] ?? NaN)) / 100;
        return zero(0, short(0), 1000, short(1000));
      },
      'C23.margin-of-safety-amount': (q) => {
        const [s = NaN, v = NaN, f = NaN] = rs(q);
        return ((s - v - f) * s) / (s - v);
      },
      'C23.sales-for-a-wider-margin': (q) => {
        const [now = NaN, goal = NaN] = pc(q);
        const even = (rs(q)[0] ?? NaN) - ((rs(q)[0] ?? NaN) * now) / 100;
        return even / (1 - goal / 100);
      },
      'C23.fixed-cost-from-margin-of-safety': (q) => {
        const [m = NaN, r = NaN] = pc(q);
        return (((rs(q)[0] ?? NaN) * r) / 100) * (1 - m / 100);
      },
      'C23.fixed-cost-from-two-years': (q) => {
        // The loss at zero sales on the line through both years.
        const [s1, s2, p1, p2] = [at(q, 'Sales', 1), at(q, 'Sales', 2), at(q, 'Profit', 1), at(q, 'Profit', 2)];
        return -(p2 - ((p2 - p1) / (s2 - s1)) * s2);
      },
      'C23.break-even-from-two-years': (q) => {
        const [s1, s2] = [at(q, 'Sales', 1), at(q, 'Sales', 2)];
        return zero(s1, s1 - at(q, 'Total cost', 1), s2, s2 - at(q, 'Total cost', 2));
      },
      'C23.profit-of-a-third-period': (q) => {
        const [loss = NaN, s1 = NaN, p = NaN, s2 = NaN, s3 = NaN] = rs(q);
        const slope = (p + loss) / (s2 - s1);
        return slope * s3 - (slope * s1 + loss);
      },
      'C23.reading-a-pv-chart': (q) => {
        const [f = NaN, p = NaN, s = NaN] = rs(q);
        return zero(0, -f, s, p);
      },
      'C23.reading-a-break-even-chart': (q) => {
        const [f = NaN, c = NaN, s = NaN] = rs(q);
        return zero(0, -f, cap(q, /at ([\d,]+) units\./), s - c);
      },
      'C23.composite-break-even': (q) => {
        const rows = q.prompt.tables?.[0]?.rows ?? [];
        const [s, c] = rows.reduce(([a, b], r) => [a + n(r[1]), b + (n(r[1]) * n(r[2])) / 100], [0, 0]);
        return zero(0, -(rs(q)[0] ?? NaN), s, c - (rs(q)[0] ?? NaN));
      },
      'C23.break-even-units-of-a-mix': (q) => {
        const [a, b] = [cap(q, /ratio (\d+):/), cap(q, /ratio \d+:(\d+)/)];
        const profit = (sets: number) => sets * (a * (at(q, 'Selling price', 1) - at(q, 'Variable cost', 1)) + b * (at(q, 'Selling price', 2) - at(q, 'Variable cost', 2))) - (rs(q)[0] ?? NaN);
        return a * zero(0, profit(0), 100, profit(100));
      },
      'C23.break-even-when-the-mix-changes': (q) => {
        const [ra = NaN, rb = NaN, x = NaN, y = NaN] = pc(q);
        const mix = (k: number) => k * ra + (100 - k) * rb;
        return ((rs(q)[0] ?? NaN) * mix(x)) / mix(y);
      },
      'C23.break-even-after-changes': (q) => {
        const [p = NaN, v = NaN, f = NaN, dp = NaN, df = NaN] = rs(q);
        const profit = (u: number) => u * (p + dp) - u * v * (1 + (pc(q)[0] ?? NaN) / 100) - f - df;
        return zero(0, profit(0), 1000, profit(1000));
      },
      'C23.volume-to-make-up-a-price-cut': (q) => {
        const [p = NaN, v = NaN] = rs(q);
        return (cap(q, /sells ([\d,]+)/) * (p - v)) / (p - v - (p * (pc(q)[0] ?? NaN)) / 100);
      },
      'C23.cash-break-even': (q) => {
        const [p = NaN, v = NaN, f = NaN, d = NaN] = rs(q);
        return zero(0, d - f, 1000, 1000 * (p - v) + d - f);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('profit divided by the variable cost gives the option that names that slip', () => {
    let seen = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C23.units-for-a-profit', seed);
      const slip = q.errors.find((e) => e.mistake.startsWith('Divided the profit wanted by the variable cost'));
      if (!slip) continue;
      seen += 1;
      const [price = NaN, fixed = NaN, profit = NaN] = rs(q);
      const each = (price * (pc(q)[0] ?? NaN)) / 100;
      expect(n(q.options.find((o) => o.id === slip.value)?.text)).toBe(Math.round(fixed / each + profit / (price - each)));
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('keyed answers on what moves the break-even point follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C23.what-moves-the-break-even-point', seed);
      const t = q.prompt.text.split('\n')[0] ?? '';
      const want = /units this quarter|by 800 units/.test(t) ? /^Neither/ : /rent|salary|yearly/.test(t) ? /ratio stays the same$/ : /supplier cuts|goes up by ₹|is lowered/.test(t) ? /ratio rises$/ : /ratio falls$/;
      expect(answerOf(q), t).toMatch(want);
    }
  });
});
