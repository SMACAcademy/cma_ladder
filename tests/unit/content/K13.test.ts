import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K13.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/K/K13';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

void at;
const rows = (q: Question) => q.prompt.tables?.[0]?.rows ?? [];

/** The best of all prices from cost upwards, in steps of ₹ 1. */
function tryPrices(a: number, k: number, cost: number) {
  let best = { price: 0, earns: -Infinity };
  for (let price = Math.floor(cost); price <= a; price += 1) {
    const earns = k * (a - price) * (price - cost);
    if (earns > best.earns + 1e-9) best = { price, earns };
  }
  return best;
}

describe('K13 pricing strategies: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K13.shop-price-through-the-chain': (q) => {
        const shop = n(answerOf(q));
        const [w, r] = pc(q) as [number, number];
        const cost = shop - (shop * r) / 100;
        expect((100 * (cost - rs(q)[0]!)) / rs(q)[0]!).toBeCloseTo(w, 6);
        return shop;
      },
      'K13.cost-allowed-by-the-shop-price': (q) => {
        // Go forward again from the cost to the buyer.
        const [r, w, p] = pc(q) as [number, number, number];
        const cost = n(answerOf(q));
        const maker = cost / (1 - p / 100);
        expect((maker * (1 + w / 100)) / (1 - r / 100)).toBeCloseTo(rs(q)[0]!, 4);
        return cost;
      },
      'K13.units-for-the-low-price-to-catch-up': (q) => {
        const [v, hi, lo] = rs(q) as [number, number, number];
        const x = n(answerOf(q));
        const high = [cap(q, /sell ([\d,]+) in the first year and [\d,]+ in/), cap(q, /first year and ([\d,]+) in/)];
        const first = cap(q, /it would sell ([\d,]+) in the first year and more/);
        expect(first * (lo - v) + 2 * x * (lo - v)).toBeCloseTo((high[0]! + 2 * high[1]!) * (hi - v), 4);
        return x;
      },
      'K13.gain-from-a-price-that-keeps-rivals-out': (q) => {
        const [v, hi, cut, lo] = rs(q) as [number, number, number, number];
        const [q1, m, low] = [cap(q, /will sell ([\d,]+) in the first year\. This/), cap(q, /market of ([\d,]+) a year/), cap(q, /stays there, it will sell ([\d,]+)/)];
        const year = (units: number, price: number) => units * price - units * v;
        const start = [year(q1, hi), year((m * pc(q)[0]!) / 100, hi - cut), year((m * pc(q)[0]!) / 100, hi - cut)];
        const stay = [year(low, lo), year(m, lo), year(m, lo)];
        return stay.reduce((a, b) => a + b, 0) - start.reduce((a, b) => a + b, 0);
      },
      'K13.best-price-in-a-second-market': (q) => tryPrices(cap(q, /P = ([\d,]+) −/), cap(q, /Q ÷ (\d+)/), rs(q)[2]! + rs(q)[3]!).price,
      'K13.gain-from-two-prices': (q) => {
        const [one, v] = rs(q) as [number, number];
        let gain = 0;
        for (const r of rows(q)) {
          const [a, k] = [n(/= ([\d,]+) −/.exec(r[1]!)![1]), n(/÷ (\d+)/.exec(r[1]!)![1])];
          expect(a).toBeGreaterThan(one);
          gain += tryPrices(a, k, v).earns - k * (a - one) * (one - v);
        }
        return gain;
      },
      'K13.least-premium-for-a-better-version': (q) => {
        const [p, v, extra, advert] = rs(q) as [number, number, number, number];
        const units = cap(q, /sells ([\d,]+)/);
        const up = n(answerOf(q));
        const later = units * (1 - pc(q)[0]! / 100) * (p + up - v - extra) - advert;
        expect(later).toBeCloseTo(units * (p - v), 3);
        return up;
      },
      'K13.yield-of-a-night': (q) => {
        const [full, low] = rs(q) as [number, number];
        const [total, a, b] = [cap(q, /with (\d+) /), cap(q, /night (\d+) /), cap(q, /rate and (\d+) at/)];
        return (100 * (a * full + b * low)) / (total * full);
      },
      'K13.chance-that-makes-waiting-worth-it': (q) => {
        const [low, full, v] = rs(q) as [number, number, number];
        const t = n(answerOf(q));
        expect((t / 100) * (full - v)).toBeCloseTo(low - v, 1);
        return t;
      },
      'K13.least-rate-for-a-group': (q) => {
        const [full, v] = rs(q) as [number, number];
        const [total, usual, group] = [cap(q, /with (\d+) /), cap(q, /sell (\d+)/), cap(q, /asks for (\d+)/)];
        const t = n(answerOf(q));
        expect(group * (t - v) + (total - group) * (full - v)).toBeCloseTo(usual * (full - v), 4);
        return t;
      },
      'K13.places-to-sell-at-the-low-price': (q) => {
        const [low, full, v] = rs(q) as [number, number, number];
        const [total, block] = [cap(q, /with (\d+) seats/), cap(q, /blocks of (\d+)/)];
        const worth = [0, 1, 2, 3, 4, 5].map((k) => (total - k * block) * (low - v) + rows(q).slice(0, k).reduce((s, r) => s + (n((r[1] ?? '').replace('%', '')) / 100) * block * (full - v), 0));
        return total - worth.indexOf(Math.max(...worth)) * block;
      },
      'K13.fare-that-rises-with-sales': (q) => {
        const [step, most] = pc(q) as [number, number];
        const [seats, seat] = [cap(q, /of the (\d+) seats/), cap(q, /number (\d+) pay/)];
        const rise = Math.min(most, step * (Math.ceil(seat / (seats / 10)) - 1));
        return rs(q)[0]! * (1 + rise / 100);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('overbooking: the answer has the lowest expected cost of all four, and every number comes up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 250; seed += 1) {
      const q = build<McqQuestion>(templates, 'K13.how-far-to-overbook', seed);
      const [empty, refused] = rs(q) as [number, number];
      const p = rows(q).map((r) => n((r[1] ?? '').replace('%', '')) / 100);
      expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      const cost = [0, 1, 2, 3].map((x) => p.reduce((s, c, k) => s + c * (Math.max(0, k - x) * empty + Math.max(0, x - k) * refused), 0));
      const best = cost.indexOf(Math.min(...cost));
      const text = q.options.find((o) => o.id === q.answer)!.text;
      expect(text).toContain(best === 0 ? 'no more' : `${best} more`);
      seen.add(text);
    }
    expect(seen.size).toBe(4);
  });
});

describe('K13: the wall between two groups fits the place', () => {
  it('names a fence that the place can use, and shuts out tickets of the other group', () => {
    const fences = new Set<string>();
    for (let seed = 1; seed <= 150; seed++) {
      const q = build<McqQuestion>(templates, 'K13.gain-from-two-prices', seed);
      const fence = /tell them apart (by [a-z ]+)\./.exec(q.prompt.text)![1]!;
      const names = rows(q).map((r) => r[0]).join(' ');
      expect(fence).toBe(/Morning/.test(names) ? 'by the hour' : /Weekday/.test(names) ? 'by the day' : /Pilgrims/.test(names) ? 'by a pilgrim pass' : 'by a card');
      expect(q.conventions.join(' ')).toContain('nobody can use a ticket meant for the other group');
      fences.add(fence);
    }
    expect(fences.size).toBe(4);
  });
});
