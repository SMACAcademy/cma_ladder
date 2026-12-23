import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C22.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C22';
import { answerOf, at, build, cap, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (n: number) => `₹ ${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const L = { made: 'Units made', sold: 'Units sold', price: 'Selling price per unit', variable: 'Variable production cost per unit', selling: 'Variable selling cost per unit', production: 'Fixed production overhead', other: 'Fixed selling and office cost' };
/** Absorption profit as a full statement: sales, cost of goods sold, under- or over-absorption, selling costs. */
function absorption(q: McqQuestion, normal: number) {
  const f = (l: string) => at(q, l);
  const rate = f(L.production) / normal;
  const cost = f(L.made) * (f(L.variable) + rate);
  const closing = (cost * (f(L.made) - f(L.sold))) / f(L.made);
  const under = f(L.production) - f(L.made) * rate;
  return f(L.sold) * f(L.price) - (cost - closing) - under - f(L.sold) * f(L.selling) - f(L.other);
}
/** Marginal profit as a full statement. */
function marginal(q: McqQuestion) {
  const f = (l: string) => at(q, l);
  const closing = (f(L.made) - f(L.sold)) * f(L.variable);
  return f(L.sold) * f(L.price) - (f(L.made) * f(L.variable) - closing) - f(L.sold) * f(L.selling) - (f(L.production) + f(L.other));
}

describe('C22 marginal and absorption costing: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C22.contribution-per-unit': (q) => (rs(q)[0] ?? NaN) - ['Direct material', 'Direct wages', 'Variable production overhead', 'Variable selling cost'].reduce((s, l) => s + at(q, l), 0),
      'C22.cost-of-one-more-unit': (q) => {
        // Rebuild the total for one unit more and take the difference.
        const [total = NaN, fixed = NaN] = rs(q);
        const units = cap(q, /made ([\d,]+)/);
        return fixed + ((total - fixed) * (units + 1)) / units - total;
      },
      'C22.stock-at-marginal-cost': (q) => {
        const each = at(q, 'Direct material') + at(q, 'Direct wages') + at(q, 'Variable production overhead');
        return cap(q, /made ([\d,]+)/) * each - cap(q, /sold ([\d,]+)/) * each;
      },
      'C22.stock-under-absorption': (q) => {
        const left = at(q, L.made) - at(q, L.sold);
        return left * at(q, L.variable) + (left * at(q, L.production)) / cap(q, /output is ([\d,]+)/);
      },
      'C22.under-or-over-absorbed': (q) => {
        const [budget = NaN, spent = NaN] = rs(q);
        const gap = (budget * cap(q, /It made ([\d,]+)/)) / cap(q, /output of ([\d,]+)/) - spent;
        return `${gap > 0 ? 'Over' : 'Under'}-absorbed by ${inr(gap)}`;
      },
      'C22.profit-under-marginal': marginal,
      'C22.profit-under-absorption': (q) => absorption(q, at(q, L.made)),
      'C22.absorption-profit-off-normal': (q) => absorption(q, cap(q, /output is ([\d,]+)/)),
      'C22.marginal-profit-for-a-quarter': (q) => {
        const [price = NaN, variable = NaN, selling = NaN, fixed = NaN, other = NaN] = rs(q);
        const [made, sold] = [cap(q, /made ([\d,]+) units/), cap(q, /units and sold ([\d,]+)/)];
        return sold * price - made * variable + (made - sold) * variable - sold * selling - 0.25 * (fixed + other);
      },
      'C22.profit-from-two-contributions': (q) => {
        const col = (i: number) => at(q, 'Units made and sold', i) * at(q, 'Selling price', i) - at(q, 'Units made and sold', i) * at(q, 'Variable cost per unit', i);
        return col(1) + col(2) - (rs(q)[0] ?? NaN);
      },
      'C22.gap-between-the-profits': (q) => {
        const open = cap(q, /with ([\d,]+) units/);
        const close = open + cap(q, /made ([\d,]+)/) - cap(q, /and sold ([\d,]+)/);
        const gap = close * (rs(q)[1] ?? NaN) - open * (rs(q)[1] ?? NaN);
        return `Higher under ${gap > 0 ? 'absorption' : 'marginal'} costing by ${inr(gap)}`;
      },
      'C22.from-one-profit-to-the-other': (q) => {
        const [from = NaN, rate = NaN] = rs(q);
        const [open, close] = [cap(q, /was ([\d,]+) units at the start/), cap(q, /and ([\d,]+) units at the end/)];
        const held = close * rate - open * rate;
        return from + (q.prompt.text.includes('profit under absorption') ? held : -held);
      },
      'C22.reconcile-with-a-new-rate': (q) => {
        const [profit = NaN, old = NaN, now = NaN] = rs(q);
        // The keyed figure must lead back to the printed absorption profit.
        const back = (m: number) => m + cap(q, /Closing stock of ([\d,]+)/) * now - cap(q, /Opening stock of ([\d,]+)/) * old;
        return 2 * profit - back(profit);
      },
      'C22.closing-stock-from-two-profits': (q) => {
        const [m = NaN, a = NaN, , rate = NaN] = rs(q);
        const open = cap(q, /stock was ([\d,]+)/);
        return (open * rate + a - m) / rate;
      },
      'C22.profit-raised-by-output': (q) => {
        const [price = NaN, variable = NaN, selling = NaN, rate = NaN] = rs(q);
        const sold = cap(q, /sold ([\d,]+)/);
        const [one, two] = [cap(q, /made ([\d,]+) in the first/), cap(q, /and ([\d,]+) in the second\./)];
        const normal = 5000; // any normal output gives the same difference
        const year = (made: number) => sold * (price - variable - selling - rate) + (made - normal) * rate;
        return year(two) - year(one);
      },
      'C22.differential-cost': (q) => {
        const total = (i: number) => ['Variable cost', 'Semi-variable cost', 'Fixed cost'].reduce((s, l) => s + at(q, l, i), 0);
        return total(2) - total(1);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const stock = build<McqQuestion>(templates, 'C22.what-goes-into-stock', seed);
      const text = stock.prompt.text;
      const want = /tax|Dividend|Loss on/.test(text) ? /Left out/ : /each unit sold|showroom|Freight|head-office/.test(text) ? /period under both/ : /Rent of the factory|works manager|depreciation|Insurance/.test(text) ? /absorption costing only/ : /under both systems$/;
      expect(answerOf(stock), text).toMatch(want);
      const higher = build<McqQuestion>(templates, 'C22.which-profit-is-higher', seed);
      if (/greater than output|clears its whole/.test(higher.prompt.text)) expect(answerOf(higher)).toBe('Marginal costing');
      if (/both ends of the period\./.test(higher.prompt.text)) expect(answerOf(higher)).toMatch(/^Neither/);
    }
  });

  it('a rate found from the overhead incurred gives the option that names that slip', () => {
    let seen = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C22.under-or-over-absorbed', seed);
      const slip = q.errors.find((e) => e.mistake === 'Found the rate from the overhead incurred.');
      if (!slip) continue;
      seen += 1;
      const spent = rs(q)[1] ?? NaN;
      const gap = (spent * cap(q, /It made ([\d,]+)/)) / cap(q, /output of ([\d,]+)/) - spent;
      expect(q.options.find((o) => o.id === slip.value)?.text).toBe(`${gap > 0 ? 'Over' : 'Under'}-absorbed by ${inr(gap)}`);
    }
    expect(seen).toBeGreaterThan(5);
  });
});
