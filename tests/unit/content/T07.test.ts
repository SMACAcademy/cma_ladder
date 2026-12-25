import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T07';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The size with the lowest cost, found by narrowing down a bowl-shaped curve and not by the formula. */
const lowest = (cost: (x: number) => number) => {
  let [a, b] = [1, 200_000];
  for (let i = 0; i < 200; i++) {
    const [p, q] = [a + (b - a) / 3, b - (b - a) / 3];
    if (cost(p) < cost(q)) b = q;
    else a = p;
  }
  return (a + b) / 2;
};
const near = (x: number, step = 1) => Math.round(x / step) * step;
/** Yearly cost, with the average stock taken from the daily growth. */
const yearly = (d: number, s: number, h: number, use = 0, make = Infinity) => (x: number) => (d / x) * s + ((make === Infinity ? x : ((make - use) * x) / make) / 2) * h;
const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));

describe('T07 economic batch quantity: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T07.batch-from-monthly-figures': (q) => near(lowest(yearly(cap(q, /sells ([\d,]+)/) * 12, rs(q)[0]!, rs(q)[1]!))),
      'T07.set-up-cost-behind-a-batch': (q) => {
        const [d, x] = [cap(q, /needs ([\d,]+)/), cap(q, /batches of ([\d,]+)/)];
        return ((x / 2) * rs(q)[0]!) / (d / x);
      },
      'T07.days-between-runs': (q) => {
        const use = cap(q, /needs ([\d,]+)/) / cap(q, /has (\d+) working/);
        let [stock, day] = [cap(q, /batches of ([\d,]+)/), 0];
        while (stock > 0) {
          stock -= use;
          day++;
        }
        return day;
      },
      'T07.highest-stock-of-a-run': (q) => {
        const [make, use, days] = [cap(q, /makes ([\d,]+)/), cap(q, /Meanwhile, ([\d,]+)/), cap(q, /lasts (\d+)/)];
        return make * days - use * days;
      },
      'T07.days-the-machine-is-free': (q) => {
        const [size, make, use] = [cap(q, /batches of ([\d,]+)/), cap(q, /turns out ([\d,]+)/), cap(q, /take ([\d,]+) on/)];
        let [left, stock, run, free] = [size, 0, 0, 0];
        while (left > 0) {
          left -= make;
          stock += make - use;
          run++;
        }
        while (stock > 0) {
          stock -= use;
          free++;
        }
        expect(run).toBe(size / make);
        return free;
      },
      'T07.stock-at-which-to-start': (q) => cap(q, /sells ([\d,]+)/) * cap(q, /takes (\d+) days/) + cap(q, /safety stock of ([\d,]+)/),
      'T07.batch-with-gradual-receipt': (q) => {
        const [use, days, make] = [cap(q, /sells ([\d,]+)/), cap(q, /its (\d+) working/), cap(q, /makes ([\d,]+) a day/)];
        return near(lowest(yearly(use * days, rs(q)[0]!, rs(q)[1]!, use, make)));
      },
      'T07.yearly-cost-with-gradual-receipt': (q) => {
        const [x, d, days, make] = [cap(q, /batches of ([\d,]+)/), cap(q, /\. ([\d,]+) are sold/), cap(q, /year of (\d+)/), cap(q, /makes ([\d,]+) a day/)];
        return yearly(d, rs(q)[0]!, rs(q)[1]!, d / days, make)(x);
      },
      'T07.batch-after-a-change': (q) => {
        // Demand 1 and holding cost 1 with a set-up cost that fits the present batch; then one figure is changed.
        const x = cap(q, /is ([\d,]+) units/);
        const t = q.prompt.text;
        const f = t.includes('four times') ? 4 : 1 + ((t.includes('falls') ? -1 : 1) * cap(q, /by ([\d.]+)%/)) / 100;
        const s = (x * x) / 2;
        return near(lowest(t.includes('Set-up cost') ? yearly(1, s * f, 1) : t.includes('Demand') ? yearly(f, s, 1) : yearly(1, s, f)));
      },
      'T07.worth-of-a-cheaper-set-up': (q) => {
        const [d, s, h] = [cap(q, /needs ([\d,]+)/), rs(q)[0]!, rs(q)[1]!];
        const least = (set: number) => yearly(d, set, h)(lowest(yearly(d, set, h)));
        return near(least(s) - least((s * (100 - cap(q, /by \*\*(\d+)%/))) / 100));
      },
      'T07.excess-cost-of-a-wrong-batch': (q) => {
        const [best, now] = [cap(q, /is ([\d,]+) units/), cap(q, /batches of ([\d,]+)/)];
        const c = yearly(1000, (best * best) / 2000, 1);
        return (c(now) / c(best) - 1) * 100;
      },
      'T07.batch-within-the-limits': (q) => Math.min(near(lowest(yearly(cap(q, /sells ([\d,]+)/), rs(q)[0]!, rs(q)[1]!))), (cap(q, /sells ([\d,]+)/) / cap(q, /over (\d+)/)) * cap(q, /within (\d+)/), cap(q, /room for ([\d,]+)/)),
      'T07.whole-number-of-runs': (q) => {
        const c = yearly(cap(q, /needs ([\d,]+)/), rs(q)[0]!, rs(q)[1]!);
        const d = cap(q, /needs ([\d,]+)/);
        const shown = q.options.map((o) => ({ text: o.text, cost: c(d / Number(/^(\d+)/.exec(o.text)![1])) })).sort((a, b) => a.cost - b.cost);
        for (let k = 1; k < 60; k++) expect(c(d / k)).toBeGreaterThanOrEqual(shown[0]!.cost - 1e-6);
        return shown[0]!.text;
      },
      'T07.hours-for-all-set-ups': (q) => {
        const [d, b, h, r] = [1, 2, 3, 4].map((c) => col(q, c)) as [number[], number[], number[], number[]];
        const need = d.reduce((t, x, i) => t + x / r[i]! + (x / b[i]!) * h[i]!, 0);
        return near(need - cap(q, /there for ([\d,]+)/));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('store and shelf life both set the limit often', () => {
    let store = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T07.batch-within-the-limits', seed);
      if (n(q.options.find((o) => o.id === q.answer)!.text) === cap(q, /room for ([\d,]+)/)) store++;
    }
    expect(store).toBeGreaterThan(40);
    expect(store).toBeLessThan(160);
  });
});
