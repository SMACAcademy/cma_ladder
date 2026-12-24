import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K15.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/K/K15';
import { answerOf, at, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const rows = (q: Question) => q.prompt.tables?.[0]?.rows ?? [];
const cells = (q: Question) => rows(q).map((r) => r.slice(1).map((c) => n(c)));

/** The most that the hours can earn: every split of the hours between two models and the transfer, tried in steps. */
function bestUse(q: Question, h: number, wanted: number, worth: number, forced?: number): number {
  const [[ua, ha, ca], [ub, hb, cb]] = cells(q) as [[number, number, number], [number, number, number]];
  const total = ua * ha + ub * hb;
  let top = -Infinity;
  const tryIt = (sent: number) => {
    const left = total - sent * h;
    for (let b = 0; b <= ub; b += ub / 100) {
      const a = Math.min(ua, (left - b * hb) / ha);
      if (a >= 0) top = Math.max(top, a * ca + b * cb + sent * worth);
    }
  };
  if (forced !== undefined) tryIt(forced);
  else for (let sent = 0; sent <= wanted; sent += 50) tryIt(sent);
  return top;
}
const demand = (q: Question) => ({ a: cap(q, /can get is ₹ ([\d,]+)/), b: cap(q, /for every (\d+) of them/) });
/** The best output for a cost per unit, found by trying every ten units. */
function tryOutputs(q: Question, cost: number) {
  const { a, b } = demand(q);
  let best = { units: 0, earns: 0 };
  for (let units = 0; units <= a * b; units += 10) {
    const earns = units * (a - units / b - cost);
    if (earns > best.earns) best = { units, earns };
  }
  return best;
}

describe('K15 transfer pricing, capacity and conflicts: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K15.least-price-with-overtime': (q) => {
        const [wanted, spare] = [cap(q, /needs ([\d,]+) more/), cap(q, /free for ([\d,]+)/)];
        const [x, guard] = rs(q) as [number, number];
        const v = at(q, 'Marginal cost in normal hours');
        return (spare * v + (wanted - spare) * (v + x) + guard) / wanted;
      },
      'K15.cheaper-way-to-make-room': (q) => {
        const [wanted, spare] = [cap(q, /wants ([\d,]+) more/), cap(q, /capacity for ([\d,]+)/)];
        const [shift, x] = rs(q) as [number, number];
        const c = at(q, 'Contribution on an outside sale');
        // Any mix of the two ways: some units made at night, the others taken from outside sales.
        let least = Infinity;
        for (let night = 0; night <= wanted - spare; night += 50) least = Math.min(least, (night > 0 ? shift : 0) + night * x + (wanted - spare - night) * c);
        return at(q, 'Marginal cost by day') + least / wanted;
      },
      'K15.least-price-when-two-products-give-way': (q) => {
        const [wanted, h, v] = [cap(q, /wants ([\d,]+)/), cap(q, /needs (\d+) machine/), rs(q)[0] as number];
        const now = cells(q).reduce((s, r) => s + (r[0] as number) * (r[2] as number), 0);
        return v + (now - bestUse(q, h, wanted, 0, wanted)) / wanted;
      },
      'K15.gain-when-only-some-units-should-move': (q) => {
        const [wanted, h] = [cap(q, /needs ([\d,]+)/), cap(q, /at (\d+) machine/)];
        const [outside, v] = rs(q) as [number, number];
        const now = cells(q).reduce((s, r) => s + (r[0] as number) * (r[2] as number), 0);
        return bestUse(q, h, wanted, outside - v) - now;
      },
      'K15.least-price-with-rent-forgone': (q) => {
        const [rent, watch] = rs(q) as [number, number];
        const units = cap(q, /asks for ([\d,]+)/);
        return (units * at(q, 'Marginal cost') + 12 * rent - 12 * watch) / units;
      },
      'K15.most-for-a-part-of-the-need': (q) => {
        const [low, high] = rs(q) as [number, number];
        const [need, least, inside, t] = [cap(q, /buys ([\d,]+)/), cap(q, /orders of ([\d,]+)/), cap(q, /offers ([\d,]+)/), n(answerOf(q))];
        expect(need).toBeGreaterThanOrEqual(least);
        expect(need - inside).toBeLessThan(least);
        // At this price the buyer's yearly bill is the same either way.
        expect((need - inside) * high + inside * t).toBeCloseTo(need * low, 4);
        return t;
      },
      'K15.company-result-if-the-buyer-leaves': (q) => {
        const [transfer, outside, freight, other] = rs(q) as [number, number, number, number];
        const [units, v] = [cap(q, /buys ([\d,]+)/), at(q, 'Marginal cost')];
        // Both divisions' results, before and after.
        const change = other - units * (transfer - v) + units * (transfer - outside) - freight;
        return `It ${change > 0 ? 'gains' : 'loses'} ${inr(change)} a year`;
      },
      'K15.output-the-buyer-chooses': (q) => {
        const cost = (rs(q)[0] as number) + (rs(q)[1] as number);
        const earned = rows(q).map((r) => n(r[0]) * (n(r[1]) - cost));
        return n(rows(q)[earned.indexOf(Math.max(...earned))]?.[0]);
      },
      'K15.output-from-a-demand-function': (q) => tryOutputs(q, n(rows(q)[1]?.[1]) + n(rows(q)[2]?.[1])).units,
      'K15.most-fee-for-buying-at-marginal-cost': (q) => {
        const [t, v, own] = rs(q) as [number, number, number];
        return tryOutputs(q, v + own).earns - tryOutputs(q, t + own).earns;
      },
      'K15.cost-of-the-wrong-supplier': (q) => {
        const need = cap(q, /needs ([\d,]+)/);
        const [north, south] = cells(q) as [number[], number[]];
        const outside = n(rows(q)[2]?.[2]);
        // Every plan in steps of 100: the lowest bill for the buyer against the lowest cost for the company.
        let [bill, atBill, best] = [Infinity, 0, Infinity];
        for (let x = 0; x <= Math.min(need, north[2] as number); x += 50) {
          for (let y = 0; y <= Math.min(need - x, south[2] as number); y += 50) {
            const rest = (need - x - y) * outside;
            const [charge, cost] = [x * (north[1] as number) + y * (south[1] as number) + rest, x * (north[0] as number) + y * (south[0] as number) + rest];
            if (charge < bill) [bill, atBill] = [charge, cost];
            best = Math.min(best, cost);
          }
        }
        return atBill - best;
      },
      'K15.price-that-shares-out-the-output': (q) => {
        const lots = cap(q, /can make (\d) lots/);
        const all = cells(q).flat() as number[];
        let top = 0;
        for (let price = 1; price <= 500; price++) if (all.filter((x) => x >= price).length >= lots) top = price;
        expect(all.filter((x) => x >= top)).toHaveLength(lots);
        return top;
      },
      'K15.profit-for-the-bonus': (q) => {
        const [formal, inside, profit] = rs(q) as [number, number, number];
        const units = cap(q, /Last year ([\d,]+)/);
        const [, maker, about] = /has its (.+? Division) in one .+ and the (.+? Division) reported/.exec(q.prompt.text) as unknown as [string, string, string];
        // Take the formal price out of the reported profit and put the inside price in.
        return maker === about ? profit - units * formal + units * inside : profit + units * formal - units * inside;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways, and each way of making room is sometimes the cheaper', () => {
    const share = (id: string, re: RegExp, read: (q: McqQuestion) => string) => Array.from({ length: 200 }, (_, i) => re.test(read(build<McqQuestion>(templates, id, i + 1)))).filter(Boolean).length;
    for (const k of [
      share('K15.company-result-if-the-buyer-leaves', /gains/, answerOf),
      share('K15.cheaper-way-to-make-room', /outside sales\.|outside sales,? kept/, (q) => q.explanation.replace('with all outside sales kept', '')),
      share('K15.profit-for-the-bonus', /is higher$/, (q) => q.working[1]!.text),
    ]) {
      expect(k).toBeGreaterThan(40);
      expect(k).toBeLessThan(160);
    }
  });
});

describe('K15: a lost discount on small orders', () => {
  it('2,000 inside gains ₹ 4,000, and only a smaller run, which is ruled out, would gain more', () => {
    const q = pack.handwritten.find((x) => x.prompt.text.includes('in one run of 2,000')) as McqQuestion;
    const cost = (inside: number) => inside * 90 + (6000 - inside) * (6000 - inside >= 5000 ? 100 : 104);
    let best = 0;
    for (let x = 0; x <= 2000; x += 100) if (cost(x) < cost(best)) best = x;
    expect([cost(0) - cost(2000), best, cost(0) - cost(best)]).toEqual([4000, 1000, 10_000]);
    expect(answerOf(q)).toContain('₹ 4,000');
    expect(q.explanation).toContain('₹ 10,000');
  });
  it('part supply of an offer below a minimum order is all or none', () => {
    for (let seed = 1; seed <= 30; seed++) expect(build<McqQuestion>(templates, 'K15.most-for-a-part-of-the-need', seed).prompt.text).toContain('all or none');
  });
});
