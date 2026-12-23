import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C24.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C24';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const say = (yes: string, no: string, x: number) => `${x > 0 ? yes : no} by ${inr(x)}`;
const profitOf = (q: McqQuestion, i: number) => at(q, 'Sales', i) - at(q, 'Variable cost', i);

/** The best profit over every order in which the products could be filled. */
function bestOrder(q: McqQuestion, hours: number): number {
  const orders = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
  return Math.max(...orders.map((o) => {
    let left = hours;
    return o.reduce((s, i) => {
      const u = Math.min(at(q, 'Most that can be sold (units)', i), Math.floor(left / at(q, 'Machine hours', i)));
      left -= u * at(q, 'Machine hours', i);
      return s + u * at(q, 'Contribution', i);
    }, 0);
  }));
}

describe('C24 marginal costing in decisions: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C24.contribution-per-machine-hour': (q) => {
        const [overhead, rate] = [...(q.prompt.tables?.[0]?.rows[2]?.[1] ?? '').matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]));
        return ((rs(q)[0] ?? NaN) - at(q, 'Direct material') - at(q, 'Direct wages')) / ((overhead as number) / (rate as number));
      },
      'C24.most-to-pay-for-a-part': (q) => {
        // Full cost less what goes on being paid.
        const goesOn = 1 - cap(q, /instead, (\d+)%/) / 100;
        return at(q, 'Direct material') + at(q, 'Direct wages') + at(q, 'Variable overhead') + at(q, 'Fixed overhead') * (1 - goesOn);
      },
      'C24.indifference-point': (q) => {
        const cost = (c: number, u: number) => at(q, 'Fixed cost a year', c) + u * at(q, 'Variable cost per unit', c);
        const u = n(answerOf(q));
        expect(cost(1, u)).toBe(cost(2, u));
        return u;
      },
      'C24.cost-of-material-in-stock': (q) => {
        const [, now = NaN, scrap = NaN] = rs(q);
        const stock = cap(q, /has ([\d,]+) kg/);
        return stock * (/all the time/.test(q.prompt.text) ? now : scrap) + (cap(q, /needs ([\d,]+) kg/) - stock) * now;
      },
      'C24.product-to-make-first': (q) => {
        // What 5,040 kg would earn on each product alone.
        const worth = [1, 2, 3, 4].map((i) => (5040 / at(q, 'Material (kg)', i)) * (at(q, 'Selling price', i) - at(q, 'Variable cost', i)));
        return `Product ${'PQRS'[worth.indexOf(Math.max(...worth))]}`;
      },
      'C24.units-of-the-second-product': (q) => {
        // Try every number of units of the asked product.
        const col = /units of A/.test(q.prompt.text) ? 1 : 2;
        const [hours, other] = [cap(q, /has ([\d,]+) labour/), 3 - col];
        let [top, units] = [-1, 0];
        for (let u = 0; u <= at(q, 'Most that can be sold (units)', col); u++) {
          const left = hours - u * at(q, 'Labour hours', col);
          if (left < 0) break;
          const v = Math.min(at(q, 'Most that can be sold (units)', other), left / at(q, 'Labour hours', other));
          const worth = u * at(q, 'Contribution', col) + v * at(q, 'Contribution', other);
          if (worth > top + 1e-6) [top, units] = [worth, u];
        }
        return units;
      },
      'C24.best-mix-profit': (q) => bestOrder(q, cap(q, /only ([\d,]+) machine/)) - (rs(q)[0] ?? NaN),
      'C24.output-where-making-pays': (q) => {
        const [buy = NaN, carriage = NaN, make = NaN, extra = NaN] = rs(q);
        const u = n(answerOf(q));
        expect(u * buy + u * carriage).toBe(extra + u * make);
        return u;
      },
      'C24.make-or-buy-with-free-capacity': (q) => {
        const [v = NaN, , price = NaN, saved = NaN, earned = NaN] = rs(q);
        const units = cap(q, /makes ([\d,]+) parts/);
        return say('Buy: cheaper', 'Make: cheaper', units * v + saved - (units * price - earned));
      },
      'C24.lowest-price-for-an-order': (q) => {
        const [packing = NaN, tool = NaN] = rs(q);
        const units = cap(q, /wants ([\d,]+)/);
        return (units * (at(q, 'Variable production cost') + packing) + tool) / units;
      },
      'C24.export-price-for-a-profit': (q) => {
        const [v = NaN, , freight = NaN, refund = NaN, gain = NaN] = rs(q);
        const units = cap(q, /make ([\d,]+)/);
        return (units * (v + freight) - units * refund + gain) / units;
      },
      'C24.order-beyond-spare-capacity': (q) => {
        const [p = NaN, v = NaN, , offer = NaN] = rs(q);
        const order = cap(q, /for ([\d,]+) units/);
        const lost = order - (cap(q, /can make ([\d,]+)/) - cap(q, /sells ([\d,]+)/));
        return say('Accept: profit rises', 'Refuse: profit would fall', order * (offer - v) - lost * (p - v));
      },
      'C24.shut-down-point': (q) => {
        const [p = NaN, v = NaN, fixed = NaN, closed = NaN] = rs(q);
        const u = n(answerOf(q));
        expect(u * (p - v) - fixed).toBe(-closed);
        return u;
      },
      'C24.shut-down-sales-value': (q) => {
        const [fixed = NaN, closed = NaN] = rs(q);
        const sales = n(answerOf(q));
        // At that value, working on loses exactly what a closed business would.
        expect(sales - (sales * (pc(q)[0] ?? NaN)) / 100 - fixed).toBeCloseTo(-closed, 6);
        return sales;
      },
      'C24.work-on-or-close': (q) => {
        const [p = NaN, v = NaN, fixed = NaN, goesOn = NaN, reopen = NaN] = rs(q);
        const months = cap(q, /season of (\d+)/);
        return say('Go on working: better', 'Close: better', months * (cap(q, /sales of ([\d,]+)/) * (p - v) - (fixed - goesOn)) + reopen);
      },
      'C24.effect-of-dropping-a-product': (q) => {
        const fixed = [1, 2, 3].reduce((s, i) => s + at(q, 'Fixed cost', i), 0);
        const now = profitOf(q, 1) + profitOf(q, 2) + profitOf(q, 3) - fixed;
        return say('Profit would rise', 'Profit would fall', profitOf(q, 1) + profitOf(q, 2) - (fixed - (rs(q)[0] ?? NaN)) - now);
      },
      'C24.dropping-one-product-for-another': (q) => say('Profit would rise', 'Profit would fall', profitOf(q, 1) * (cap(q, /grow by (\d+)%/) / 100) - profitOf(q, 3) - (rs(q)[0] ?? NaN)),
      'C24.cheaper-method-at-an-output': (q) => {
        const units = cap(q, /make ([\d,]+) units/) * 12;
        return say('Method B: cheaper', 'Method A: cheaper', units * (at(q, 'Variable cost per unit', 1) - at(q, 'Variable cost per unit', 2)) - (at(q, 'Fixed cost a year', 2) - at(q, 'Fixed cost a year', 1)));
      },
      'C24.best-level-of-output': (q) => {
        // Climb from the lowest level, comparing extra revenue with extra cost over any later level.
        const v = rs(q)[0] ?? NaN;
        const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => n(c)) as [number, number, number]);
        let here = rows[0]!;
        for (const next of rows.slice(1)) if (next[0] * next[1] - here[0] * here[1] > (next[0] - here[0]) * v + next[2] - here[2]) here = next;
        return `${here[0].toLocaleString('en-IN')} units`;
      },
      'C24.replacing-a-machine': (q) => {
        const [price = NaN, run = NaN, , scrap = NaN, cost = NaN] = rs(q);
        return say('Replace it: better', 'Keep it: better', cap(q, /last (\d+) more/) * (cost - run) + scrap - price);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways', () => {
    for (const id of ['C24.make-or-buy-with-free-capacity', 'C24.order-beyond-spare-capacity', 'C24.work-on-or-close', 'C24.effect-of-dropping-a-product', 'C24.dropping-one-product-for-another', 'C24.cheaper-method-at-an-output', 'C24.replacing-a-machine']) {
      const first = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)).split(':')[0]?.replace(/ by.*/, ''));
      const counts = [...new Set(first)].map((x) => first.filter((y) => y === x).length);
      expect(counts.length, id).toBe(2);
      expect(Math.min(...counts), `${id}: ${counts.join(' ')}`).toBeGreaterThanOrEqual(30);
    }
  });

  it('the book value slip leaves the sale price out', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C24.replacing-a-machine', seed);
      const slip = q.errors.find((e) => e.mistake.startsWith('Deducted the book value') && !e.mistake.includes('direction'));
      if (!slip) continue;
      seen += 1;
      const [price = NaN, run = NaN, book = NaN, , cost = NaN] = rs(q);
      expect(q.options.find((o) => o.id === slip.value)?.text).toBe(say('Replace it: better', 'Keep it: better', cap(q, /last (\d+) more/) * (cost - run) - (price - book)));
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('keyed answers of the ranking bank name what is short', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C24.how-to-rank-products', seed);
      const t = q.prompt.text;
      const want = /welders|harvest|union/.test(t) ? /labour hour/ : /press |oven|looms/.test(t) ? /machine hour/ : /Copper|cane|resin/.test(t) ? /kg of material/ : /₹ 50 lakh|licence/i.test(t) ? /P\/V/ : /per unit/;
      expect(answerOf(q), t).toMatch(want);
    }
  });
});
