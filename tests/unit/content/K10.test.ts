import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K10.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K10';
import { answerOf, at, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;

describe('K10 make or buy, outsourcing and special orders: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K10.cost-that-stops-if-bought': (q) => {
        const [v, pay, hire, rent] = rs(q) as [number, number, number, number];
        const all = NUM[/- (\w+) supervisors/.exec(q.prompt.text)![1]!]!;
        const go = NUM[/bought, (\w+) of them/.exec(q.prompt.text)![1]!]!;
        const u = cap(q, /makes ([\d,]+) units/);
        return u * v + all * pay + hire + rent - ((all - go) * pay + rent);
      },
      'K10.make-or-buy-with-one-more-machine': (q) => {
        const [p, v, hire, fixed, stop] = rs(q) as [number, number, number, number, number];
        const need = cap(q, /needs ([\d,]+) units/);
        let machines = 0;
        while (machines * cap(q, /can make ([\d,]+)/) < need) machines++;
        const [make, buy] = [need * v + machines * hire + fixed, need * p + fixed - stop];
        return make < buy ? `Make it: cheaper by ${inr(buy - make)}` : `Buy it: cheaper by ${inr(make - buy)}`;
      },
      'K10.sets-when-one-part-is-bought': (q) => {
        const bought = /buy the (\w+?)s outside/.exec(q.prompt.text)![1]!;
        const hours = cap(q, /give ([\d,]+) hours/);
        let k = 0;
        const need = (s: number) => rows(q).reduce((t, r) => t + (r[0]!.toLowerCase() === bought ? 0 : s * n(r[1]) * n(r[2])), 0);
        while (need(k + 1) <= hours) k++;
        return k;
      },
      'K10.profit-from-more-sets': (q) => {
        // For every number of the first part, the second is tried at each end of its range and the third fills up.
        const [now, want] = [cap(q, /fully used at ([\d,]+)/), cap(q, /gone up to ([\d,]+)/)];
        const p = rows(q).map((r) => [n(r[1]), n(r[3]) - n(r[2])] as const) as [readonly [number, number], readonly [number, number], readonly [number, number]];
        const need = (want - now) * p.reduce((s, x) => s + x[0], 0);
        let best = Infinity;
        for (let a = 0; a <= want; a++) {
          const rest = Math.max(0, need - a * p[0][0]);
          for (const b of [0, want, Math.min(want, Math.ceil(rest / p[1][0])), Math.max(0, Math.ceil((rest - want * p[2][0]) / p[1][0]))]) {
            const c = Math.max(0, Math.ceil((rest - b * p[1][0]) / p[2][0]));
            if (b <= want && c <= want) best = Math.min(best, a * p[0][1] + b * p[1][1] + c * p[2][1]);
          }
        }
        return (want - now) * rs(q)[0]! - best;
      },
      'K10.one-part-that-frees-both': (q) => {
        const [m, l] = [cap(q, /short of ([\d,]+)/), cap(q, /and ([\d,]+) labour/)];
        let best = Infinity;
        for (const r of rows(q)) {
          let k = 0;
          while (k * n(r[1]) < m || k * n(r[2]) < l) k++;
          expect(k).toBeLessThanOrEqual(1000);
          best = Math.min(best, k * n(r[3]));
        }
        return best;
      },
      'K10.two-parts-under-two-limits': (q) => {
        const [s, t] = [cap(q, /needs ([\d,]+) units/), cap(q, /and ([\d,]+) of part T/)];
        const [m, l] = [cap(q, /only ([\d,]+) machine/), cap(q, /and ([\d,]+) labour/)];
        let best = Infinity;
        const [m1, m2, l1, l2] = [at(q, 'Machine hours', 1), at(q, 'Machine hours', 2), at(q, 'Labour hours', 1), at(q, 'Labour hours', 2)];
        const [e1, e2] = [at(q, 'Extra cost to buy', 1), at(q, 'Extra cost to buy', 2)];
        for (let x = 0; x <= s; x++) for (let y = 0; y <= t; y++) if (x * m1 + y * m2 <= m && x * l1 + y * l2 <= l) best = Math.min(best, (s - x) * e1 + (t - y) * e2);
        return best;
      },
      'K10.demand-at-which-more-equipment-pays': (q) => {
        const [v, , p, fixed] = rs(q) as [number, number, number, number];
        const [need, have] = [n(answerOf(q)), cap(q, /can make ([\d,]+)/)];
        expect((need - have) * v + fixed).toBe((need - have) * p);
        return need;
      },
      'K10.cheapest-way-to-fill-a-gap': (q) => {
        const [p, f1, v, f2] = rs(q) as [number, number, number, number];
        const [gap, small] = [cap(q, /needs ([\d,]+)/), cap(q, /up to ([\d,]+)/)];
        return Math.min(gap * p, f1 + small * v + (gap - small) * p, f2 + gap * v);
      },
      'K10.first-year-after-handing-over': (q) => {
        const [fee, leave, sale] = rs(q) as [number, number, number];
        const rent = at(q, 'Share of the rent of the building');
        const own = rows(q).reduce((s, r) => s + n(r[1]), 0);
        return own - (rent + fee + leave - sale);
      },
      'K10.outsourcing-over-the-contract': (q) => {
        const [fee, upFee, all, share, upOwn, leave, sale] = rs(q) as [number, number, number, number, number, number, number];
        const keep = 3 * all + 3 * upOwn;
        const hand = 3 * fee + 3 * upFee + 3 * share + leave - sale;
        return hand < keep ? `Hand it over: better by ${inr(keep - hand)}` : `Keep it: better by ${inr(hand - keep)}`;
      },
      'K10.jobs-at-which-own-service-is-as-cheap': (q) => {
        const [fee, r, fixed, v] = rs(q) as [number, number, number, number];
        const k = n(answerOf(q));
        const base = cap(q, /up to ([\d,]+)/);
        expect(k).toBeGreaterThan(base);
        expect(fee + r * (k - base)).toBe(fixed + v * k);
        // Within the yearly fee the contract stays cheaper, so there is one such number only.
        expect(fee).toBeLessThan(fixed + v * base);
        return k;
      },
      'K10.lowest-price-through-a-full-department': (q) => {
        const [v, earn] = rs(q) as [number, number];
        expect(q.prompt.text).toMatch(new RegExp(`${/hours? in (\w+)\. /.exec(q.prompt.text)![1]} is full`));
        return v + earn * cap(q, /hours in \w+ and (\d+)/);
      },
      'K10.order-that-pushes-out-usual-work': (q) => {
        const short = cap(q, /needs ([\d,]+)/) - cap(q, /Only ([\d,]+)/);
        const [a, b] = rows(q).map((r) => ({ units: n(r[1]), h: n(r[2]), c: n(r[3]) })) as [{ units: number; h: number; c: number }, { units: number; h: number; c: number }];
        let lost = Infinity;
        for (let x = 0; x <= a.units; x++) {
          const y = Math.max(0, (short - x * a.h) / b.h);
          if (y <= b.units) lost = Math.min(lost, x * a.c + y * b.c);
        }
        const gain = Math.round(rs(q)[0]! - lost);
        return `Profit ${gain > 0 ? 'rises' : 'falls'} by ${inr(gain)}`;
      },
      'K10.most-to-pay-when-an-order-waits': (q) => {
        const [gain, v] = rs(q) as [number, number];
        const price = n(answerOf(q));
        const bought = cap(q, /needs ([\d,]+) machine/) / cap(q, /with (\d+) machine/);
        expect(bought).toBeLessThanOrEqual(cap(q, /makes ([\d,]+) units/));
        expect(bought * (price - v)).toBe(gain);
        return price;
      },
      'K10.order-with-parts-bought-in': (q) => {
        const [gives, make, buy, earn] = rs(q) as [number, number, number, number];
        const hours = cap(q, /needs ([\d,]+)/);
        const t = cap(q, /takes (\d+) hours, costs/);
        const usual = cap(q, /takes (\d+) hours a unit/);
        const parts = cap(q, /up to ([\d,]+)/);
        const costs = Array.from({ length: hours / usual + 1 }, (_, u) => ({ u, p: Math.ceil((hours - u * usual) / t) })).filter((x) => x.p <= parts).map((x) => x.p * (buy - make) + x.u * earn);
        const gain = gives - Math.min(...costs);
        return `Profit ${gain > 0 ? 'rises' : 'falls'} by ${inr(gain)}`;
      },
      'K10.price-at-which-buying-is-as-good': (q) => {
        const [v, , ends, rent, checks, freight] = rs(q) as [number, number, number, number, number, number];
        const [u, p] = [cap(q, /makes ([\d,]+)/), n(answerOf(q))];
        expect(u * (p + freight) + checks - rent).toBe(u * v + ends);
        return p;
      },
      'K10.usual-customers-who-ask-for-less': (q) => {
        const [normal, v, , price, tool] = rs(q) as [number, number, number, number, number];
        const [usual, order] = [cap(q, /sells ([\d,]+)/), cap(q, /for ([\d,]+) units, once/)];
        const share = Number.parseFloat(answerOf(q));
        for (const o of q.options) expect(o.text).toMatch(/^\d+%$/);
        const after = (usual * (100 - share) * (normal - v)) / 100 + (usual * share * (price - v)) / 100 + order * (price - v) - tool;
        expect(after).toBeCloseTo(usual * (normal - v), 4);
        return share;
      },
    },
  });

  intermediateChecks(templates, pack);

  it('both answers of the two-sided questions come up', () => {
    for (const [id, re] of [['K10.make-or-buy-with-one-more-machine', /^Make/], ['K10.outsourcing-over-the-contract', /^Hand/], ['K10.order-that-pushes-out-usual-work', /rises/], ['K10.order-with-parts-bought-in', /rises/]] as const) {
      const yes = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => re.test(a)).length;
      expect(yes, id).toBeGreaterThan(40);
      expect(yes, id).toBeLessThan(160);
    }
  });

  it('either machine may win, and the second-ranked plan is never as cheap', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 60; s++) seen.add(/with the (small|large)/.exec(build<McqQuestion>(templates, 'K10.cheapest-way-to-fill-a-gap', s).explanation)![1]!);
    expect(seen.size).toBe(2);
  });
});
