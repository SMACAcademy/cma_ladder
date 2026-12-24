import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C39.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C39';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const say = (what: string, x: number) => `${what} ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;

/** The most that three products can earn from the hours, over every order of filling demand. */
function mostFrom(q: McqQuestion, hours: number): number {
  const c = (i: number) => at(q, 'Selling price', i) - at(q, 'Variable cost', i);
  return Math.max(...[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]].map((o) => {
    let left = hours;
    return o.reduce((s, i) => {
      const u = Math.min(at(q, 'Most that can be sold in a month (units)', i), left / at(q, 'Labour hours', i));
      left -= u * at(q, 'Labour hours', i);
      return s + u * c(i);
    }, 0);
  }));
}

describe('C39 setting a transfer price: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C39.least-price-for-the-supplier': (q) => {
        const v = at(q, 'Variable cost of making');
        const lost = /idle capacity/.test(q.prompt.text) ? 0 : at(q, 'Outside selling price') - at(q, 'Variable selling cost on outside sales') - v;
        return v + lost;
      },
      'C39.least-price-with-some-idle-capacity': (q) => {
        // At this price the division earns the same with the transfer as without it.
        const [p, v] = rs(q) as [number, number];
        const [all, out, wanted, t] = [cap(q, /can make ([\d,]+)/), cap(q, /sells ([\d,]+)/), cap(q, /asks for ([\d,]+)/), n(answerOf(q))];
        expect((all - wanted) * (p - v) + wanted * (t - v)).toBe(out * (p - v));
        return t;
      },
      'C39.least-price-behind-a-cost-plus-price': (q) => {
        const [price, market, packing] = rs(q) as [number, number, number];
        const [mark, share] = pc(q) as [number, number];
        const v = ((price * 100) / (100 + mark)) * (share / 100);
        return /idle capacity/.test(q.prompt.text) ? v : v + (market - packing - v);
      },
      'C39.supply-that-pushes-out-sales-after-tax': (q) => {
        const [market, local, t, v] = rs(q) as [number, number, number, number];
        const [home, away] = pc(q) as [number, number];
        const [all, out, wanted] = [cap(q, /can make ([\d,]+)/), cap(q, /sells ([\d,]+)/), cap(q, /needs ([\d,]+)/)];
        // Whole profit of both companies under each plan; the final selling price abroad is any figure.
        const group = (sold: number, sent: number) => ((sold * market + sent * t - (sold + sent) * v) * (100 - home)) / 100 + (wanted * (9000 - (sent > 0 ? t : local)) * (100 - away)) / 100;
        expect(all - out).toBeGreaterThan(0);
        expect(all - out).toBeLessThan(wanted);
        return say('Group profit after tax', Math.round(group(all - wanted, wanted) - group(out, 0)));
      },
      'C39.most-the-buyer-can-pay': (q) => {
        const [outside, freight, price, own] = rs(q) as [number, number, number, number];
        return own + outside + freight < price ? outside + freight : price - own;
      },
      'C39.room-to-agree': (q) => {
        const [v, , market, selling, offer, test] = rs(q) as [number, number, number, number, number, number];
        const least = /idle capacity/.test(q.prompt.text) ? v : v + (market - selling - v);
        return least > offer + test ? 'No price suits both divisions' : `From ${inr(least)} to ${inr(offer + test)}`;
      },
      'C39.company-gain-when-the-supplier-is-full': (q) => {
        const [, market, selling, freight] = rs(q) as [number, number, number, number];
        const units = cap(q, /buys ([\d,]+) a year/);
        return units * (market + freight) - units * (market - selling);
      },
      'C39.price-when-hours-are-short': (q) => {
        const [v, price, cost] = rs(q) as [number, number, number];
        const valves = cap(q, /take (\d+) machine/) / cap(q, /takes (\d+) machine/);
        return v + valves * price - valves * cost;
      },
      'C39.price-from-the-product-pushed-out': (q) => {
        // What the three products lose when the hours of the whole order are taken away.
        const [hours, wanted, h] = [cap(q, /has ([\d,]+) labour/), cap(q, /asked for ([\d,]+)/), cap(q, /takes (\d+) labour/)];
        return (rs(q)[0] as number) + (mostFrom(q, hours) - mostFrom(q, hours - wanted * h)) / wanted;
      },
      'C39.best-use-of-the-output': (q) => {
        const [v, market, own, price] = rs(q) as [number, number, number, number];
        const [all, few] = [cap(q, /can make ([\d,]+)/), cap(q, /only ([\d,]+)/)];
        const cut = (market * (100 - (pc(q)[0] as number))) / 100;
        const plans = [all * (price - own), few * market + (all - few) * (price - own), all * cut];
        return Math.max(...plans) - all * v;
      },
      'C39.effect-on-a-third-division': (q) => {
        const [offer, tools, price, v] = rs(q) as [number, number, number, number];
        const units = cap(q, /buys ([\d,]+)/);
        return say('The company’s profit', units * (price - v) + units * (offer - price) - units * tools);
      },
      'C39.tax-saved-by-a-new-price': (q) => {
        const [home, away] = pc(q) as [number, number];
        const [old, now] = rs(q) as [number, number];
        const move = cap(q, /sells ([\d,]+)/) * (now - old);
        return (-move * home) / 100 + (move * away) / 100;
      },
      'C39.high-or-low-price-abroad': (q) => {
        const [home, away, duty = 0] = pc(q) as [number, number, number?];
        const gain = (100 - home) * 100 - (100 - away) * (100 + duty);
        return gain === 0 ? 'Any price in the range, as it makes no difference' : gain > 0 ? 'The highest price that the rules allow' : 'The lowest price that the rules allow';
      },
      'C39.supply-from-home-after-tax': (q) => {
        const [local, t, v] = rs(q) as [number, number, number];
        const [home, away] = pc(q) as [number, number];
        const units = cap(q, /buys ([\d,]+)/);
        const before = units * (local - v);
        return before - (units * (t - v) * home) / 100 - (units * (local - t) * away) / 100;
      },
      'C39.group-profit-after-tax-and-duty': (q) => {
        const [duty, home, away] = pc(q) as [number, number, number];
        const units = cap(q, /sells ([\d,]+) a year/);
        const [cost, t, own, price] = ['Cost at home', 'Transfer price', 'Selling cost abroad', 'Selling price abroad'].map((l) => units * at(q, l)) as [number, number, number, number];
        const paid = (t * duty) / 100;
        const tax = ((t - cost) * home) / 100 + ((price - t - paid - own) * away) / 100;
        return price - cost - own - paid - tax;
      },
      'C39.tax-set-against-duty': (q) => {
        const [home, away, duty] = pc(q) as [number, number, number];
        const [old, now] = rs(q) as [number, number];
        const units = cap(q, /sells ([\d,]+)/);
        // Any cost and selling price will do: only the change counts.
        const group = (t: number) => units * (((t - 100) * (100 - home)) / 100 + ((5000 - t - (t * duty) / 100) * (100 - away)) / 100);
        return say('Group profit after tax', group(now) - group(old));
      },
      'C39.extra-tax-at-arms-length': (q) => {
        const [used, others, freight, credit] = rs(q) as [number, number, number, number];
        return ((cap(q, /sold ([\d,]+)/) * (pc(q)[0] as number)) / 100) * (others + credit - (used + freight));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every kind of result comes up, and none too often', () => {
    const answers = (id: string) => Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
    const share = (id: string, re: RegExp) => answers(id).filter((a) => re.test(a)).length;
    for (const [id, re, lo, hi] of [
      ['C39.effect-on-a-third-division', /rises/, 50, 150],
      ['C39.tax-set-against-duty', /rises/, 50, 150],
      ['C39.room-to-agree', /^No price/, 25, 90],
      ['C39.supply-that-pushes-out-sales-after-tax', /rises/, 50, 150],
      ['C39.high-or-low-price-abroad', /highest/, 40, 95],
      ['C39.high-or-low-price-abroad', /lowest/, 40, 95],
      ['C39.high-or-low-price-abroad', /^Any/, 40, 95],
    ] as const) {
      const k = share(id, re);
      expect(k, `${id} ${re}`).toBeGreaterThanOrEqual(lo);
      expect(k, `${id} ${re}`).toBeLessThanOrEqual(hi);
    }
  });

  it('a range runs from a figure the supplier could name to one the buyer could, and never backwards', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C39.room-to-agree', seed);
      const [v, cost, market, selling, offer, test] = rs(q) as [number, number, number, number, number, number];
      for (const o of q.options) {
        const m = /^From ₹ ([\d,]+) to ₹ ([\d,]+)$/.exec(o.text);
        if (m === null) continue;
        const [lo, hi] = [n(m[1]), n(m[2])];
        expect(lo, `${q.id}: ${o.text}`).toBeLessThan(hi);
        const e = q.errors.find((x) => x.value === o.id);
        if (/gap between the two limits/.test(e?.mistake ?? '')) expect([lo, hi]).toEqual([offer + test, market - selling]);
        else {
          expect([v, cost, market, market - selling], `${q.id}: ${o.text}`).toContain(lo);
          expect([offer, offer + test, market], `${q.id}: ${o.text}`).toContain(hi);
        }
      }
    }
  });

  it('each plan for the output is best now and then, and both states of capacity are asked', () => {
    const plans = { inside: 0, mix: 0, outside: 0 };
    let idle = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const why = build<McqQuestion>(templates, 'C39.best-use-of-the-output', seed).explanation;
      plans[/^The product/.test(why) ? 'inside' : /^Each unit/.test(why) ? 'mix' : 'outside'] += 1;
      if (/idle/.test(build<McqQuestion>(templates, 'C39.least-price-for-the-supplier', seed).prompt.text)) idle += 1;
    }
    expect(Math.min(plans.inside, plans.mix, plans.outside), JSON.stringify(plans)).toBeGreaterThanOrEqual(12);
    expect(idle).toBeGreaterThan(60);
    expect(idle).toBeLessThan(140);
  });

  it('keyed answers of the capacity bank agree with the scene', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C39.what-the-supplier-gives-up', seed);
      const t = q.prompt.text;
      const want = /shaft|welders|milk/.test(t) ? /another product$/ : /500 more|10,000|40%/.test(t) ? /on some units$/ : /wait in line|open market|turns away/.test(t) ? /on every unit$/ : /only$/;
      expect(answerOf(q), t).toMatch(want);
    }
  });
});
