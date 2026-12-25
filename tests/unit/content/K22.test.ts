import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K22.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K22';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const people = (hours: number, each: number) => { let k = 0; while (k * each < hours) k += 1; return k; };
const SHOPS = ['Ashoka Mart', 'Bharani Shops', 'Chandra Stores', 'Dhanush Retail', 'Esha Bazaar'];

describe('K22 activity based budgeting, customers and responsibility: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K22.set-up-budget-from-the-sales-plan': (q) => {
        const [each = NaN, team = NaN] = rs(q);
        const sets = ['A', 'B', 'C'].map((p) => (at(q, p) + (p === 'A' ? cap(q, /grow by ([\d,]+) units/) : 0)) / at(q, p, 2));
        return sets.reduce((t, x) => t + x * each, team);
      },
      'K22.budget-that-falls-each-quarter': (q) => {
        // Sum of a geometric series.
        const r = 1 - pc(q)[0]! / 100;
        return (cap(q, /does ([\d,]+) jobs/) * rs(q)[0]! * (1 - r ** 4)) / (1 - r);
      },
      'K22.largest-discount-for-orders-by-app': (q) => {
        const [all = NaN, , , pay = NaN, app = NaN, order = NaN] = rs(q);
        return ((all - pay - app) / order) * 100;
      },
      'K22.cost-that-the-manager-answers-for': (q) => {
        const theirs = ['Rent, from a lease signed by the board', 'Scrap from sheets with faults, bought by the purchase office', 'Depreciation of the machines', 'Share of the pay of the head office'];
        const rows = q.prompt.tables![0]!.rows;
        return rows.reduce((t, r) => t + (theirs.includes(r[0]!) ? 0 : n(r[1])), 0);
      },
      'K22.posts-that-the-plan-needs': (q) => {
        const hours = q.prompt.tables![0]!.rows.reduce((t, r) => t + n(r[1]) * Number(r[2]), 0);
        return people(hours, cap(q, /works ([\d,]+) hours/)) * rs(q)[0]!;
      },
      'K22.spent-against-the-work-done': (q) => {
        const [first = NaN, , each = NaN, spent = NaN] = rs(q);
        // The first budget, moved by the change in the number of inspections.
        const x = first + (cap(q, /this took ([\d,]+) inspections/) - cap(q, /for ([\d,]+) inspections:/)) * each - spent;
        return `₹ ${Math.abs(x).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
      },
      'K22.peak-of-the-profit-curve': (q) => {
        const p = SHOPS.map((x) => at(q, x, 1) - at(q, x, 2)).sort((a, b) => b - a);
        let [sum, top] = [0, 0];
        for (const x of p) { sum += x; top = Math.max(top, sum); }
        return (top / sum) * 100;
      },
      'K22.orders-until-a-customer-has-paid-back': (q) => {
        const [win = NaN, order = NaN, cost = NaN] = rs(q);
        const [m = NaN, off = NaN] = pc(q);
        const full = (order * m) / 100 - cost;
        return Math.ceil((win + (cap(q, /first (\d+) orders/) * order * off) / 100) / full);
      },
      'K22.delivery-charge-that-mends-a-customer': (q) => {
        const [gross = NaN, each = NaN, other = NaN, target = NaN] = rs(q);
        const left = (cap(q, /asks for ([\d,]+) small/) * pc(q)[0]!) / 100;
        let charge = 0;
        while (gross - other - left * each + left * charge < target - 1e-6) charge += 1;
        return charge;
      },
      'K22.part-of-the-overrun-that-sales-caused': (q) => {
        // The whole overrun, less the parts of the two others.
        const [budget = NaN, spent = NaN] = rs(q);
        const [plan, did, bad] = [cap(q, /for ([\d,]+) set-ups\. All/), cap(q, /there were ([\d,]+), for/), cap(q, /and (\d+) from poor/)];
        const rate = budget / plan;
        return spent - budget - bad * rate - (spent - did * rate);
      },
      'K22.cheapest-way-to-fill-the-hours': (q) => {
        const [pay = NaN, over = NaN] = rs(q);
        const [missing, each] = [cap(q, /short of ([\d,]+) hours/), cap(q, /works ([\d,]+) hours/)];
        return Math.min(...Array.from({ length: 8 }, (_, k) => k * pay + Math.max(0, missing - k * each) * over));
      },
      'K22.lot-size-that-frees-a-post': (q) => {
        const [units, h, other, each, now] = [cap(q, /makes ([\d,]+) pumps/), cap(q, /takes (\d+) hours/), cap(q, /spend ([\d,]+) hours/), cap(q, /each works ([\d,]+) hours/), cap(q, /are (\d+) setters/)];
        let lot = 1;
        while ((units / lot) * h + other > (now - 1) * each + 1e-6) lot += 1;
        return lot;
      },
      'K22.profit-when-two-customers-leave': (q) => {
        const [pay = NaN] = rs(q);
        const both = (l: string) => at(q, l, 1) + at(q, l, 2);
        const spare = /no free hours/.test(q.prompt.text) ? 0 : cap(q, /has ([\d,]+) free hours/);
        const freed = spare + both('Hours of the team') >= cap(q, /for ([\d,]+) hours each/) ? pay : 0;
        return say(freed + both('Freight') - both('Contribution before serving'));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('two customers who leave raise the profit in some cases and lower it in others', () => {
    const ways = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) ways.add(answerOf(build<McqQuestion>(templates, 'K22.profit-when-two-customers-leave', seed)).split(' ')[0]!);
    expect([...ways].sort()).toEqual(['Falls', 'Rises']);
  });

  it('the table of the shift names three costs of each kind', () => {
    const q = build<McqQuestion>(templates, 'K22.cost-that-the-manager-answers-for', 3);
    expect(q.prompt.tables![0]!.rows).toHaveLength(6);
    expect(cellOf(q, 'No such line')).toBeUndefined();
  });
});
