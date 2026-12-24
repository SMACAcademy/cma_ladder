import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C31.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C31';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;

describe('C31 activity based costing in decisions: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C31.cost-of-serving-a-customer': (q) => {
        const orders = cap(q, /sent (\d+) orders/);
        return orders * at(q, 'Handling orders', 2) + orders * cap(q, /in (\d+) lots/) * at(q, 'Delivery', 2) + cap(q, /visited the customer (\d+)/) * at(q, 'Sales visits', 2);
      },
      'C31.net-saving-from-less-rework': (q) => {
        const units = cap(q, /makes ([\d,]+) units/);
        const cost = (p: number) => ((units * p) / 100) * (rs(q)[0] ?? NaN);
        return cost(pc(q)[0] ?? NaN) - (cost(pc(q)[1] ?? NaN) + (rs(q)[1] ?? NaN));
      },
      'C31.cost-of-unused-capacity': (q) => {
        const practical = (cap(q, /handle ([\d,]+)/) * 80) / 100;
        const cost = rs(q)[0] ?? NaN;
        return cost - (cost / practical) * cap(q, /it handled ([\d,]+)/);
      },
      'C31.profit-from-a-customer': (q) => {
        const paid = ((rs(q)[0] ?? NaN) * (100 - (pc(q)[0] ?? NaN))) / 100;
        const p = paid - ((rs(q)[0] ?? NaN) * (pc(q)[1] ?? NaN)) / 100 - cap(q, /sent (\d+)/) * at(q, 'Handling an order') - cap(q, /which (\d+) were urgent/) * at(q, 'Extra cost of an urgent delivery') - cap(q, /goods (\d+) times/) * at(q, 'Handling a return');
        return `${p > 0 ? 'Profit' : 'Loss'} of ${inr(p)}`;
      },
      'C31.order-size-that-breaks-even': (q) => {
        // At the right size, margin of the year = orders + visits, exactly.
        const [c = NaN, order = NaN, visits = NaN] = rs(q);
        const units = cap(q, /buys ([\d,]+) units/);
        const size = n(answerOf(q));
        expect(units * c - (units / size) * order - visits).toBeCloseTo(0, 6);
        return size;
      },
      'C31.price-for-a-special-order': (q) => {
        const [direct = NaN, setup = NaN, check = NaN, design = NaN] = rs(q);
        const units = cap(q, /for ([\d,]+) units/);
        const p = n(answerOf(q));
        const cost = units * direct + (units / cap(q, /runs of (\d+)/)) * (setup + 2 * check) + design;
        // The profit of the order is the stated share of its price.
        expect((units * p - cost) / (units * p)).toBeCloseTo((pc(q)[0] ?? NaN) / 100, 9);
        return p;
      },
      'C31.budget-of-the-purchase-office': (q) => {
        const orders = [1, 2].map((c) => (at(q, 'Units to be made', c) / at(q, 'Units in a run', c)) * at(q, 'Purchase orders for each run', c));
        return (rs(q)[0] ?? NaN) + (orders[0]! + orders[1]!) * (rs(q)[1] ?? NaN);
      },
      'C31.activity-cost-over-or-under-recovered': (q) => {
        const d = ((rs(q)[0] ?? NaN) * cap(q, /there were (\d+)/)) / cap(q, /for ([\d,]+) set-ups/) - (rs(q)[1] ?? NaN);
        return `${d > 0 ? 'Over' : 'Under'}-recovered by ${inr(d)}`;
      },
      'C31.most-profitable-customer': (q) => {
        const cost = pc(q)[0] ?? NaN;
        const left = [1, 2, 3].map((c) => {
          const row = (l: string) => (q.prompt.tables?.[0]?.rows.find((r) => r[0] === l) ?? [])[c] ?? '';
          const off = row('Discount') === 'Nil' ? 0 : n(row('Discount'));
          return (at(q, 'Sales at list price', c) * (100 - off - cost)) / 100 - at(q, 'Orders', c) * (rs(q)[0] ?? NaN) - at(q, 'Delivery trips', c) * (rs(q)[1] ?? NaN);
        });
        const top = Math.max(...left);
        return `Customer ${'ABC'[left.indexOf(top)]}, ${inr(top)}`;
      },
      'C31.two-channels-compared': (q) => {
        const [price = NaN, goods = NaN, order = NaN, parcel = NaN, back = NaN] = rs(q);
        const [comm = NaN, share = NaN] = pc(q);
        const [u, w] = [at(q, 'Units sold', 1), at(q, 'Units sold', 2)];
        const shops = u * price - (u * price * comm) / 100 - u * goods - (u / cap(q, /order (\d+) units/)) * order;
        const web = w * price - w * goods - w * parcel - ((w * share) / 100) * back;
        return `${shops > web ? 'Shops' : 'Website'}, by ${inr(shops - web)}`;
      },
      'C31.profit-if-a-product-is-dropped': (q) => {
        // Profit with R less profit without it, rent being the same in both.
        const acts = at(q, 'Set-up cost') + at(q, 'Ordering cost');
        const withR = at(q, 'Sales') - at(q, 'Material, labour and power') - acts + (rs(q)[1] ?? NaN);
        const without = -(acts * (100 - (pc(q)[0] ?? NaN))) / 100;
        expect(at(q, 'Sales') - at(q, 'Material, labour and power') - acts - at(q, 'Share of works rent')).toBe(-(rs(q)[0] ?? NaN));
        return `${without > withR ? 'Rises' : 'Falls'} by ${inr(without - withR)}`;
      },
      'C31.saving-when-staff-come-in-whole-numbers': (q) => {
        const [now, each] = [cap(q, /raises ([\d,]+)/), cap(q, /can raise ([\d,]+)/)];
        const staff = (x: number) => Math.floor((x - 1) / each) + 1;
        return (staff(now) - staff((now * (100 - (pc(q)[0] ?? NaN))) / 100)) * (rs(q)[0] ?? NaN) - (rs(q)[1] ?? NaN);
      },
      'C31.order-cost-from-minutes': (q) => {
        const work = cap(q, /has (\d+) staff/) * cap(q, /paid for (\d+) hours/) * 60 * 0.8;
        const [orders, items, urgent] = [cap(q, /sent (\d+) orders/), cap(q, /orders of (\d+) items/), cap(q, /each, (\d+) of them/)];
        const plain = cap(q, /An order takes (\d+)/) + items * cap(q, /plus (\d+) minutes/);
        const used = (orders - urgent) * plain + urgent * (plain + cap(q, /urgent order takes (\d+)/));
        return ((rs(q)[0] ?? NaN) / work) * used;
      },
      'C31.set-up-budget-after-improvement': (q) => {
        const runs = ((cap(q, /makes ([\d,]+) units/) * (100 + (pc(q)[0] ?? NaN))) / 100) / cap(q, /will be of (\d+) units/);
        const hours = Number(/set-up of ([\d.]+) hours/.exec(q.prompt.text)![1]);
        return (rs(q)[0] ?? NaN) + Math.round(((runs * hours * (100 - (pc(q)[1] ?? NaN))) / 100) * (rs(q)[1] ?? NaN));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways', () => {
    const ids: [string, RegExp][] = [['C31.profit-from-a-customer', /Profit/], ['C31.activity-cost-over-or-under-recovered', /Over/], ['C31.two-channels-compared', /Shops/], ['C31.profit-if-a-product-is-dropped', /Rises/]];
    for (const [id, yes] of ids) {
      const hits = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => yes.test(a)).length;
      expect(hits, id).toBeGreaterThan(40);
      expect(hits, id).toBeLessThan(160);
    }
  });

  it('every customer can be the best one, and seldom the largest', () => {
    const tally = { A: 0, B: 0, C: 0 };
    let largest = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C31.most-profitable-customer', seed);
      const who = answerOf(q)[9] as 'A' | 'B' | 'C';
      tally[who] += 1;
      const sales = [1, 2, 3].map((c) => at(q, 'Sales at list price', c));
      if (sales['ABC'.indexOf(who)] === Math.max(...sales)) largest += 1;
    }
    expect(Math.min(...Object.values(tally))).toBeGreaterThan(40);
    expect(largest).toBeLessThan(120);
  });
});
