import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T30';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const z = (q: McqQuestion, i = 0) => Number([...q.conventions.join(' ').matchAll(/z = ([\d.]+)/g)][i]![1]);
const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => parseFloat(r[c]!.replace(/[₹, ]/g, '')));
/** Deviation of a sum, with one variance added for each day. */
const over = (sd: number, days: number) => {
  let v = 0;
  for (let d = 0; d < days; d++) v += sd * sd;
  return v ** 0.5;
};
/** Average of a figure over all cases of a table of demands and chances. */
const mean = (q: McqQuestion, f: (d: number) => number) => col(q, 0).reduce((t, d, i) => t + (f(d) * col(q, 1)[i]!) / 100, 0);
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const right = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)!.text;

/** Walks over all lots and keeps the cheapest one of each price. */
const walk = (q: McqQuestion) => {
  const [from, price] = [col(q, 0), col(q, 1)];
  const [d, order, rate] = [cap(q, /needs ([\d,]+)/), rs(q)[0]!, cap(q, /costs (\d+)% of its price/) / 100];
  let best = [Infinity, 0, 0];
  for (let lot = 1; lot <= d; lot++) {
    const p = price[from.filter((f) => f <= lot).length - 1]!;
    const total = p * (d + (lot * rate) / 2) + (order * d) / lot;
    if (total < best[0]! - 1e-6) best = [total, lot, p];
  }
  return best;
};

describe('T30 stock when demand varies: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T30.spread-over-the-lead-time': (q) => over(cap(q, /deviation of (\d+)/), cap(q, /takes (\d+) days/)),
      'T30.reorder-point-from-the-lead-time': (q) => cap(q, /, ([\d,]+) are sold/) + Math.round(z(q) * cap(q, /whole time is (\d+)/)),
      'T30.loss-of-one-too-many-or-too-few': (q) => {
        const [cost, sale, left] = rs(q) as [number, number, number];
        // Money of one unit more, if there is a buyer for it and if there is none.
        return q.prompt.text.includes('too few') ? -cost + sale : -(-cost + left);
      },
      'T30.safety-stock-after-a-change': (q) => {
        const [a, b, now] = [cap(q, /time is (\d+)/), cap(q, /needs (\d+)/), cap(q, /stock is (\d+)/)];
        return Math.round((now * over(1, b)) / over(1, a));
      },
      'T30.reorder-point-from-daily-sales': (q) => {
        const days = cap(q, /arrive (\d+) days/);
        return Math.round(cap(q, /sells (\d+)/) * days + z(q) * over(cap(q, /of a day is (\d+)/), days));
      },
      'T30.turnover-with-safety-stock': (q) => {
        const [d, lot, safe] = [cap(q, /sells ([\d,]+)/), cap(q, /orders ([\d,]+)/), cap(q, /stock of (\d+)/)];
        let area = 0;
        for (let i = 0; i < 1000; i++) area += (safe + lot * (1 - (i + 0.5) / 1000)) / 1000;
        return Math.round((10 * d) / area) / 10;
      },
      'T30.chance-at-a-given-reorder-point': (q) => {
        const days = cap(q, /time is (\d+)/);
        const deviations = (cap(q, /when ([\d,]+) are left/) - days * cap(q, /sells (\d+)/)) / over(cap(q, /deviation of (\d+)/), days);
        return tidy(100 - col(q, 1)[col(q, 0).findIndex((x) => Math.abs(x - deviations) < 1e-6)]!);
      },
      'T30.order-at-a-review': (q) => {
        const days = cap(q, /every (\d+) days/) + cap(q, /after (\d+) days/);
        return Math.round(cap(q, /sells (\d+)/) * days + z(q) * over(cap(q, /deviation of (\d+)/), days)) - cap(q, /check, ([\d,]+)/) - cap(q, /and ([\d,]+) are on/);
      },
      'T30.average-stock-with-reviews': (q) => cap(q, /stock is (\d+)/) + 0.5 * cap(q, /sells ([\d,]+)/) * cap(q, /every (\d+)/),
      'T30.lots-that-must-be-compared': (q) => {
        const [from, lots] = [col(q, 0), col(q, 2)];
        const own = lots.findIndex((x, i) => x >= from[i]! && (i === 2 || x < from[i + 1]!));
        const all = [lots[own]!, ...from.slice(own + 1)].map((x) => x.toLocaleString('en-IN'));
        return all.length === 2 ? all.join(' and ') : `${all[0]}, ${all[1]} and ${all[2]}`;
      },
      'T30.units-sold-on-average': (q) => tidy(mean(q, (d) => Math.min(d, cap(q, /bought (\d+)/)))),
      'T30.cost-of-a-higher-chance': (q) => tidy((z(q, 1) - z(q)) * over(cap(q, /deviation of (\d+)/), cap(q, /time is (\d+)/)) * rs(q)[0]!),
      'T30.share-of-demand-from-stock': (q) => {
        const lot = cap(q, /orders ([\d,]+)/);
        return `${col(q, 0).find((_, i) => (100 * (lot - col(q, 2)[i]!)) / lot >= cap(q, /serve \*\*(\d+)%/))} units`;
      },
      'T30.extra-safety-stock-of-reviews': (q) => {
        const [lead, sd] = [cap(q, /time is (\d+)/), cap(q, /deviation of (\d+)/)];
        return Math.round(z(q) * over(sd, lead + cap(q, /every (\d+) days/))) - Math.round(z(q) * over(sd, lead));
      },
      'T30.cheapest-lot-over-all-prices': (q) => {
        const [, lot, p] = walk(q) as [number, number, number];
        return `${lot.toLocaleString('en-IN')} units at ₹ ${Number.isInteger(p) ? p : toDecimals(p, 2)}`;
      },
      'T30.how-many-to-buy-once': (q) => {
        const [cost, sale, left] = rs(q) as [number, number, number];
        const loss = (x: number) => mean(q, (d) => (d > x ? (d - x) * (sale - cost) : (x - d) * (cost - left)));
        return String(col(q, 0).reduce((a, b) => (loss(b) < loss(a) ? b : a)));
      },
      'T30.average-loss-of-an-order': (q) => {
        const [few, many] = rs(q) as [number, number];
        const x = cap(q, /buys (\d+)/);
        return tidy(mean(q, (d) => (d > x ? (d - x) * few : (x - d) * many)));
      },
      'T30.average-profit-of-an-order': (q) => {
        const [cost, sale, left] = rs(q) as [number, number, number];
        const x = cap(q, /buys (\d+)/);
        const sold = mean(q, (d) => Math.min(d, x));
        return tidy(sold * (sale - cost) - (x - sold) * (cost - left));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('price breaks: the economic lot and a larger lot both win often', () => {
    let larger = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T30.cheapest-lot-over-all-prices', seed);
      if (col(q, 0).includes(n(/^[\d,]+/.exec(right(q))![0]))) larger++;
    }
    expect(larger).toBeGreaterThan(50);
    expect(larger).toBeLessThan(150);
  });

  it('reorder point: no safety stock ends in one half', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'T30.reorder-point-from-the-lead-time', seed);
      expect(Math.abs(((z(q) * cap(q, /whole time is (\d+)/)) % 1) - 0.5)).toBeGreaterThan(0.01);
    }
  });

  it('share of demand: the goal can always be misread in the column of chances', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T30.share-of-demand-from-stock', seed);
      const goal = cap(q, /serve \*\*(\d+)%/);
      const key = q.errors.find((e) => e.key)!;
      expect(q.options.find((o) => o.id === key.value)!.text).toBe(`${col(q, 0)[col(q, 1).findIndex((c) => c >= goal)]} units`);
    }
  });

  it('two systems: goods on their way are never said to be taken off a fixed lot', () => {
    for (let seed = 1; seed <= 200; seed++) {
      expect(build<McqQuestion>(templates, 'T30.three-statements-two-systems', seed).prompt.text).not.toMatch(/off the order in both/);
    }
  });

  it('single order: the best number is not always the middle one', () => {
    const at = [0, 0, 0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'T30.how-many-to-buy-once', seed);
      at[col(q, 0).indexOf(Number(right(q)))]!++;
    }
    expect(Math.min(at[1]!, at[2]!, at[3]!)).toBeGreaterThan(30);
  });
});
