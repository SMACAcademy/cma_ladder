import { describe } from 'vitest';
import { pack } from '@/content/F/F25.pack';
import type { Question } from '@/content/types';
import { templates } from '@/generators/F/F25';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rowsOf = (q: Question) => q.prompt.tables![0]!.rows;
/** The cheapest whole lot, found by trying lots around the lowest point and not by the formula. */
function bestLot(need: number, order: number, keep: number): number {
  const cost = (x: number) => (need / x) * order + (x / 2) * keep;
  let x = 1;
  for (const by of [1000, 100, 10, 1]) while (cost(x + by) < cost(x)) x += by;
  while (x > 1 && cost(x - 1) < cost(x)) x -= 1;
  return x;
}
/** The average of a stock that falls evenly from its highest to its lowest level. */
const mean = (high: number, low: number) => (high + low) / 2;
const monthsIn = (t: string) => (/half/.test(t) ? 0.5 : Number(/\d/.exec(t)![0]) + (t.includes('½') ? 0.5 : 0));
const lotOf = (q: Question) => {
  const [price, order, store] = rs(q) as [number, number, number];
  return { price, lot: bestLot(cap(q, /needs ([\d,]+)/), order, store + (price / 100) * pc(q)[0]!) };
};

describe('F25 managing inventory: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F25.yearly-cost-of-one-unit-in-stock': (q) => pc(q).reduce((s, p) => s + (rs(q)[0]! * p) / 100, 0) + rs(q)[1]!,
      'F25.gain-from-fewer-shortages': (q) => {
        const [price, cost] = rs(q) as [number, number];
        const lost = cap(q, /sales of (\d+)/);
        return lost * price - lost * cost - cap(q, /\. (\d+) more/) * ((cost * pc(q)[0]!) / 100);
      },
      'F25.money-in-lots-and-safety-stock': (q) => {
        const low = cap(q, /safety stock of ([\d,]+)/);
        return mean(low + cap(q, /lots of ([\d,]+)/), low) * rs(q)[0]!;
      },
      'F25.cash-freed-by-a-surer-supplier': (q) => {
        const [avg, max] = [cap(q, /uses (\d+)/), cap(q, /and (\d+) at most/)];
        const [a, b] = rowsOf(q).map((r) => max * n(r[2]) - avg * n(r[1])) as [number, number];
        return a * rs(q)[0]! - b * rs(q)[0]!;
      },
      'F25.safety-stock-with-the-lowest-cost': (q) => {
        const all = rowsOf(q).map((r) => [n(r[0]), n(r[0]) * rs(q)[1]! + n(r[1]) * rs(q)[0]!] as const);
        return all.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
      },
      'F25.economic-lot-with-the-cost-of-funds': (q) => lotOf(q).lot,
      'F25.money-behind-the-economic-lot': (q) => mean(lotOf(q).lot, 0) * lotOf(q).price,
      'F25.extra-money-in-larger-lots': (q) => {
        const p = rs(q)[0]!;
        return mean(cap(q, /for lots of ([\d,]+)/), 0) * (p - (p * pc(q)[0]!) / 100) - mean(cap(q, /in lots of ([\d,]+)/), 0) * p;
      },
      'F25.least-discount-worth-taking': (q) => {
        const [order, keep] = rs(q) as [number, number];
        const [need, a, b] = [cap(q, /uses ([\d,]+)/), cap(q, /them in lots of ([\d,]+)/), cap(q, /buy lots of ([\d,]+)/)];
        return (mean(b, 0) - mean(a, 0)) * keep - (need / a - need / b) * order;
      },
      'F25.net-gain-from-a-bulk-offer': (q) => {
        const [price, order, rent] = rs(q) as [number, number, number];
        const [need, a, b] = [cap(q, /uses ([\d,]+)/), cap(q, /in lots of ([\d,]+)/), cap(q, /For lots of ([\d,]+)/)];
        const [off, k] = pc(q) as [number, number];
        const cheap = price * (1 - off / 100);
        return need * (price - cheap) + (need / a - need / b) * order - (mean(b, 0) * cheap - mean(a, 0) * price) * (k / 100) - rent;
      },
      'F25.item-that-ties-up-most': (q) => rowsOf(q).reduce((a, b) => (n(b[1]) * n(b[2]) > n(a[1]) * n(a[2]) ? b : a))[0]!,
      'F25.saving-from-selective-control': (q) => {
        const [a, c] = rs(q) as [number, number];
        const [, a1, c1] = /to hold (.+?) of class A and (.+?) of class C/.exec(q.prompt.text)!;
        const now = cap(q, /holds (\d+) months/);
        const stock = (x: number, y: number) => (a / 12) * x + (c / 12) * y;
        return (stock(now, now) - stock(monthsIn(a1!), monthsIn(c1!))) * (pc(q)[0]! / 100);
      },
      'F25.sell-dead-stock-now-or-later': (q) => {
        const [, now, later, rent] = rs(q) as [number, number, number, number];
        return now + (now * pc(q)[0]!) / 100 - (later - rent);
      },
      'F25.interest-behind-days-of-stock': (q) => ((rs(q)[0]! * (pc(q)[0]! / 100)) / 360) * cap(q, /for (\d+) days/),
      'F25.cash-freed-by-faster-turnover': (q) => {
        const cost = rs(q)[0]! - (rs(q)[0]! * pc(q)[0]!) / 100;
        return cost / cap(q, /over (\d+) times a year/) - cost / cap(q, /over (\d+) times\?/);
      },
      'F25.yearly-gain-from-shorter-holding': (q) => {
        const held = (c: number) => rowsOf(q).reduce((s, r) => s + (n(r[1]) * n(r[c])) / 360, 0);
        return (held(2) - held(3)) * (pc(q)[0]! / 100) - rs(q)[0]!;
      },
      'F25.net-saving-from-just-in-time': (q) => {
        const [buys, s0, s1, trips] = rs(q) as [number, number, number, number];
        const [up, k] = pc(q) as [number, number];
        return (s0 * k) / 100 - ((s1 * k) / 100 + (buys * up) / 100 + trips);
      },
    },
  });
  financeChecks(templates, pack);
});
