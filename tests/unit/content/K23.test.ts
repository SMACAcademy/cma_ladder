import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K23.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K23';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

describe('K23 just in time and its measures: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K23.interest-saved-by-faster-turns': (q) => {
        const days = (t: number) => (rs(q)[0]! / 360) * (360 / t);
        return ((days(cap(q, /over (\d+) times last/)) - days(cap(q, /turn over (\d+) times\./))) * pc(q)[0]!) / 100;
      },
      'K23.net-gain-of-the-change': (q) => {
        const [cut = NaN, rent = NaN, pay = NaN, lease = NaN, stop = NaN] = rs(q);
        // Yearly cost before the change and after it.
        const people = cap(q, /Of (\d+) storekeepers/);
        const before = (cut * pc(q)[0]!) / 100 + rent + people * pay;
        const after = rent - (rent * pc(q)[1]!) / 100 + (people - cap(q, /a year, (\d+) would move/)) * pay + lease + cap(q, /a year\. (\d+) times a year/) * stop;
        return before - after;
      },
      'K23.least-cut-in-stock-that-pays': (q) => {
        const [each = NaN, lease = NaN, rent = NaN] = rs(q);
        const [few, many] = [cap(q, /in place of (\d+)\./), cap(q, /deliveries: (\d+) a year/)];
        const perRupee = (pc(q)[0]! + pc(q)[1]!) / 100;
        let cut = 0;
        while (cut * perRupee + few * each + rent < many * each + lease - 1e-6) cut += 1000;
        return cut;
      },
      'K23.order-cost-that-makes-small-lots-right': (q) => {
        // The cost of an order at which the usual formula gives the small lot.
        const [D, lot, hold] = [cap(q, /uses ([\d,]+) valves/), cap(q, /order only ([\d,]+) at/), rs(q)[1]!];
        let [lo, hi] = [0, 60_000];
        for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (Math.sqrt((2 * D * mid) / hold) < lot) lo = mid; else hi = mid; }
        return Math.round(lo * 1e6) / 1e6;
      },
      'K23.price-rise-that-uses-up-the-gain': (q) => {
        const [D, few, many] = [cap(q, /buys ([\d,]+) tins/), cap(q, /in (\d+) equal lots\. The/), cap(q, /in (\d+) equal lots, but/)];
        const [hold = NaN, order = NaN, check = NaN] = rs(q);
        const per = (lots: number) => hold / (2 * lots) + (lots * order) / D;
        return per(few) + check / D - per(many);
      },
      'K23.price-at-which-a-weak-supplier-is-even': (q) => {
        const [price = NaN, look = NaN, back = NaN, margin = NaN] = rs(q);
        return price - look - (pc(q)[0]! * back) / 100 - (cap(q, /sale of ([\d,]+) units/) / cap(q, /needs ([\d,]+) screens/)) * margin;
      },
      'K23.yearly-cost-of-late-lorries': (q) => {
        const [late = NaN, made = NaN] = pc(q);
        const [more = NaN, margin = NaN] = rs(q);
        const stops = (cap(q, /gets (\d+) lorries/) * late) / 100;
        const each = cap(q, /still for (\d+) hours/) * cap(q, /makes (\d+) units/) * ((made / 100) * more + (1 - made / 100) * margin);
        return stops * each;
      },
      'K23.late-share-that-ends-the-gain': (q) => {
        const [save = NaN, lease = NaN, stop = NaN] = rs(q);
        const net = stop - (stop * pc(q)[0]!) / 100;
        return (100 * (save - lease)) / (net * cap(q, /deliveries, (\d+) a year/));
      },
      'K23.buffer-with-the-least-cost': (q) => {
        const orders = cap(q, /gets (\d+) deliveries/);
        const [stop = NaN, keep = NaN] = rs(q);
        const late = ['1 day', '2 days', '3 days'].map((l) => (at(q, l) / 100) * orders);
        // Each day of buffer saves one day of every delay that is at least so long.
        let [cost, best] = [late.reduce((t, x, i) => t + x * (i + 1) * stop, 0), Infinity];
        for (let b = 0; b <= 3; b++) { best = Math.min(best, cost); cost += keep - late.slice(b).reduce((a, x) => a + x, 0) * stop; }
        return best;
      },
      'K23.busy-month-by-stock-or-overtime': (q) => {
        const cap0 = cap(q, /make ([\d,]+) fans/);
        const need = [cap(q, /April ([\d,]+) are/), cap(q, /May ([\d,]+) and/), cap(q, /June ([\d,]+)\./)];
        const [hold = NaN, over = NaN] = rs(q);
        let best = Infinity;
        for (let a = 0; a <= cap0 - need[0]!; a += 50) for (let m = 0; m <= cap0 - need[1]!; m += 50) {
          const left = need[2]! - cap0 - a - m;
          if (left >= 0) best = Math.min(best, a * 2 * hold + m * hold + left * over);
        }
        return best;
      },
      'K23.on-time-and-in-full': (q) => {
        const all = cap(q, /sent out (\d+) orders/);
        const [late, short, both] = [cap(q, /\. (\d+) of them came late/), cap(q, /and in (\d+) something/), cap(q, /missing\. (\d+) orders are/)];
        // Count the orders one by one: first the late ones, then those that are short.
        let good = 0;
        for (let i = 0; i < all; i++) { const isLate = i < late; const isShort = i >= late - both && i < late - both + short; if (!isLate && !isShort) good += 1; }
        return (100 * good) / all;
      },
      'K23.cost-share-of-the-long-delays': (q) => {
        const cost = (l: string) => at(q, l, 1) * at(q, l, 2);
        return 100 - (100 * (cost('Up to an hour') + cost('Later the same day'))) / (cost('Up to an hour') + cost('Later the same day') + cost('One day or more'));
      },
      'K23.waiting-to-cut-for-a-better-share': (q) => {
        const work = cap(q, /worked on for (\d+) hours/);
        const rest = cap(q, /inspected for (\d+) hours/) + cap(q, /moved for (\d+) hours/);
        const wait = cap(q, /waits for (\d+) hours/);
        let cut = 0;
        while (work / (work + rest + wait - cut) < pc(q)[0]! / 100 - 1e-9) cut += 1;
        return cut;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the right answer to the yearly gain is never the money that was set free', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'K23.net-gain-of-the-change', seed);
      expect(n(answerOf(q))).toBeLessThan(rs(q)[0]!);
    }
  });

  it('fans for the busy month come from April in some cases, and from overtime in others', () => {
    const ways = new Set<boolean>();
    for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>(templates, 'K23.busy-month-by-stock-or-overtime', seed);
      const [hold = NaN, over = NaN] = rs(q);
      expect(/ in April/.test(q.explanation)).toBe(over > 2 * hold);
      ways.add(over > 2 * hold);
    }
    expect(ways.size).toBe(2);
  });

  it('the yearly gain turns into a loss after the number of stops that is named', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>(templates, 'K23.net-gain-of-the-change', seed);
      const more = Number(/ stops\. (\d+) more/.exec(q.explanation)![1]);
      const [gain, stop] = [n(answerOf(q)), rs(q)[4]!];
      expect(gain - more * stop).toBeLessThan(0);
      expect(gain - (more - 1) * stop).toBeGreaterThanOrEqual(0);
    }
  });
});
