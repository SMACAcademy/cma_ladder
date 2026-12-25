import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V17';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const side = (price: number, value: number) => `Priced ${price > value ? 'above' : 'below'} its estimated value by ₹ ${Math.abs(price - value).toLocaleString('en-IN')}`;

describe('V17 fundamental analysis: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V17.diffusion-index-of-the-month': (q) => {
        const gaps = rows(q).map((r) => n(r[2]) - n(r[1]));
        return gaps.reduce((s, g) => s + (g > 0 ? 10 : g === 0 ? 5 : 0), 0);
      },
      'V17.sales-that-follow-the-economy': (q) => {
        const [slope, fixed] = [cap(q, /S = (\d+)/), cap(q, /Y − ([\d,]+)/)];
        const y = cap(q, /year Y is (\d+)/) * (1 + cap(q, /grow by (\d)%/) / 100);
        return (slope * y - fixed) * (cap(q, /expects (\d+)%/) / 100);
      },
      'V17.growth-from-its-parts': (q) => {
        const now = rows(q).map((r, i) => n(r[1]) * (i === 4 ? -1 : 1));
        const base = now.reduce((a, b) => a + b, 0);
        // Each part adds its weight times its growth.
        return now.reduce((s, x, i) => s + (x / base) * n(rows(q)[i]![2]), 0);
      },
      'V17.profit-in-a-downturn': (q) => {
        const sales = cap(q, /sales of ₹ ([\d,]+) crore/);
        const fixed = cap(q, /fixed cost of ₹ ([\d,.]+) crore/);
        const vc = cap(q, /cost of (\d+)% of sales/) / 100;
        const f = 1 - (cap(q, /cut by (\d)/) * cap(q, /means ([\d.]+)% less/)) / 100;
        const profit = (s: number) => s - s * vc - fixed;
        return ((profit(sales) - profit(sales * f)) / profit(sales)) * 100;
      },
      'V17.return-without-more-borrowing': (q) => {
        // Equity of this year if assets were financed as last year.
        const equity = at(q, 'Total assets', 2) * (at(q, 'Equity') / at(q, 'Total assets'));
        const [r0, r1] = pc(q);
        expect((at(q, 'Profit after tax') / at(q, 'Equity')) * 100).toBeCloseTo(r0!, 0);
        expect((at(q, 'Profit after tax', 2) / at(q, 'Equity', 2)) * 100).toBeCloseTo(r1!, 0);
        return (at(q, 'Profit after tax', 2) / equity) * 100;
      },
      'V17.growth-that-kept-profit-allows': (q) => {
        const [e, d, b] = rs(q) as [number, number, number];
        return ((b + e - d) / b - 1) * 100;
      },
      'V17.forecast-of-earnings-per-share': (q) => {
        const [s, i] = rs(q) as [number, number];
        const [g, m, t] = pc(q) as [number, number, number];
        const before = s * (1 + g / 100) * (m / 100) - i;
        return (before - before * (t / 100)) / (cap(q, /has ([\d.]+) crore/) + cap(q, /issues ([\d.]+) crore/));
      },
      'V17.earnings-that-will-last': (q) => {
        const [p, g, l] = rs(q) as [number, number, number];
        const t = pc(q)[0]! / 100;
        const before = p / (1 - t) - g + l;
        return (before * (1 - t)) / cap(q, /has (\d+) crore shares/);
      },
      'V17.estimate-against-the-price': (q) => {
        const [, next, price] = rs(q) as [number, number, number];
        return side(price, next * cap(q, /price of (\d+) times/));
      },
      'V17.value-over-three-economies': (q) => {
        expect(rows(q).reduce((s, r) => s + Number(r[1]), 0)).toBeCloseTo(1, 9);
        return rows(q).reduce((s, r) => s + Number(r[1]) * n(r[2]) * n(r[3]), 0);
      },
      'V17.growth-that-the-price-assumes': (q) => {
        const g = n(answerOf(q)) / 100;
        const [p, e] = rs(q) as [number, number];
        const years = cap(q, /next (\d) years/);
        const k = cap(q, /want (\d+)%/) / 100;
        const m = cap(q, /trade at (\d+) times/);
        // At the keyed growth the share is worth its price today.
        expect(Math.abs((e * (1 + g) ** years * m) / (1 + k) ** years - p) / p).toBeLessThan(0.0015 * years);
        let [low, high] = [0, 100];
        for (let i = 0; i < 60; i++) {
          const x = (low + high) / 2;
          if ((e * (1 + x / 100) ** years * m) / (1 + k) ** years < p) low = x;
          else high = x;
        }
        return low;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the price lies on both sides of the estimate', () => {
    const above = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V17.estimate-against-the-price', i + 1))).filter((x) => x.includes('above')).length;
    expect(above).toBeGreaterThan(40);
    expect(above).toBeLessThan(160);
  });
});
