import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C42.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C42';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/**
 * Mix and quantity through averages: quantity is the change in units at the average budgeted rate, and mix is the
 * units sold at the difference between the two averages.
 */
const averages = (q: McqQuestion, rate: (r: number[]) => number, sold: number) => {
  const all = rows(q);
  const [b, s] = [add(all.map((r) => r[0]!)), add(all.map((r) => r[sold]!))];
  const [planned, got] = [add(all.map((r) => r[0]! * rate(r))) / b, add(all.map((r) => r[sold]! * rate(r))) / s];
  return { mix: s * (got - planned), quantity: (s - b) * planned };
};
const margin = (r: number[]) => r[1]! - r[2]!;

describe('C42 sales variances: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C42.price-variance': (q) => {
        const sold = cap(q, /sold ([\d,]+) at/);
        return say(sold * rs(q)[1]! - sold * rs(q)[0]!);
      },
      'C42.volume-by-value': (q) => say(cap(q, /were ([\d,]+) at/) * rs(q)[0]! - cap(q, /was ([\d,]+) /) * rs(q)[0]!),
      'C42.volume-by-margin': (q) => {
        const units = cap(q, /it sold ([\d,]+), at/) - cap(q, /sell ([\d,]+) /);
        return say(units * rs(q)[0]! - units * rs(q)[1]!);
      },
      'C42.total-margin-variance': (q) => {
        // Price and volume, added.
        const [bp = NaN, c = NaN, ap = NaN] = rs(q);
        const sold = cap(q, /it sold ([\d,]+) at/);
        return say(sold * (ap - bp) + (sold - cap(q, /sell ([\d,]+) /)) * (bp - c));
      },
      'C42.price-with-a-discount': (q) => {
        const list = rs(q)[0]!;
        const [low, high] = [cap(q, /Another ([\d,]+) went/), cap(q, /and ([\d,]+) were sold at a premium/)];
        return say(low * list * (1 - pc(q)[0]! / 100) + high * list * (1 + pc(q)[1]! / 100) - (low + high) * list);
      },
      'C42.mix-by-value': (q) => say(averages(q, (r) => r[1]!, 3).mix),
      'C42.quantity-by-value': (q) => say(averages(q, (r) => r[1]!, 3).quantity),
      'C42.mix-by-margin': (q) => say(averages(q, margin, 3).mix),
      'C42.margin-mix-of-three-products': (q) => say(averages(q, margin, 3).mix),
      'C42.volume-by-contribution': (q) => {
        // Profit under marginal costing at both levels; the fixed costs drop out.
        const [p = NaN, v = NaN, f = NaN] = rs(q);
        const [b, s] = [cap(q, /\. ([\d,]+) units were/), cap(q, /and ([\d,]+) were sold/)];
        return say(s * (p - v) - b * f - (b * (p - v) - b * f));
      },
      'C42.market-size-variance': (q) => {
        // The whole change less the part of the market share.
        const m = rs(q)[0]!;
        const [b, size, s] = [cap(q, /sell ([\d,]+) /), cap(q, /to be ([\d,]+),/), cap(q, /firm sold ([\d,]+)/)];
        return say((s - b) * m - (s - (size * pc(q)[0]!) / 100) * m);
      },
      'C42.volume-after-a-price-change': (q) => {
        const [b = NaN, a = NaN] = rs(q);
        const change = ((/raised/.test(q.prompt.text) ? 1 : -1) * pc(q)[0]!) / 100;
        const priceVariance = (a * change) / (1 + change);
        return say(a - b - priceVariance);
      },
      'C42.budgeted-units-worked-back': (q) => {
        const [sales = NaN, p = NaN] = rs(q);
        const [dp = NaN, dv = NaN] = directed(q);
        return ((sales - dp) / p - dv / p).toLocaleString('en-IN');
      },
      'C42.margin-mix-on-a-value-basis': (q) => {
        // Actual sales at the difference between the actual and the budgeted average margin.
        const all = rows(q);
        const [b, s] = [add(all.map((r) => r[0]!)), add(all.map((r) => r[1]!))];
        return say(add(all.map((r) => (r[1]! * r[2]!) / 100)) - (s * add(all.map((r) => (r[0]! * r[2]!) / 100))) / b);
      },
      'C42.margin-volume-from-the-other-method': (q) => {
        const v = directed(q)[1]!;
        return say(v - v / (1 + pc(q)[0]! / 100));
      },
      'C42.market-share-worked-back': (q) => {
        const firm = (cap(q, /market of ([\d,]+) /) * pc(q)[0]!) / 100 + directed(q)[0]! / rs(q)[0]!;
        return Math.round((firm * 100) / pc(q)[0]!).toLocaleString('en-IN');
      },
    },
  });
  intermediateChecks(templates, pack);

  it('products in a table are different, and every margin is above zero', () => {
    for (const id of ['C42.mix-by-margin', 'C42.margin-mix-of-three-products'])
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const names = q.prompt.tables![0]!.rows.map((r) => r[0]);
        expect(new Set(names).size).toBe(names.length);
        for (const r of rows(q)) expect(margin(r)).toBeGreaterThan(0);
        expect(answerOf(q)).toMatch(/^₹ [\d,]+ (adverse|favourable)$/);
      }
  });

  it('by value, the option worked on the profit a unit can be found from the table', () => {
    let seen = 0;
    for (const [id, part] of [['C42.mix-by-value', 'mix'], ['C42.quantity-by-value', 'quantity']] as const)
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const slip = q.errors.find((e) => e.mistake === 'Used the profit a unit.');
        if (!slip) continue;
        seen += 1;
        expect(q.options.find((o) => o.id === slip.value)!.text).toBe(say(averages(q, margin, 3)[part]));
      }
    expect(seen).toBeGreaterThan(50);
  });

  it('no sentence says “A adverse”', () => {
    for (const t of templates) for (let seed = 1; seed <= 60; seed++) expect(JSON.stringify(build(templates, t.id, seed))).not.toMatch(/\bA adverse|\ba adverse/);
  });
});
