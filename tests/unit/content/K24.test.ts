import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K24.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K24';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

describe('K24 throughput accounting: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K24.return-on-investment-from-core-measures': (q) => {
        const [price = NaN, material = NaN, freight = NaN, pay = NaN, rest = NaN, inv = NaN] = rs(q);
        // Turnover of the investment × the part of throughput that is left as profit.
        const t = cap(q, /sold ([\d,]+) lamps/) * (price - material - freight);
        return 100 * (t / inv) * (1 - (pay + rest) / t);
      },
      'K24.throughput-needed-for-a-productivity': (q) => {
        const [oe = NaN, price = NaN, material = NaN, piece = NaN] = rs(q);
        const goal = Number(/productivity of ([\d.]+)\*\*/.exec(q.prompt.text)![1]);
        let bags = 0;
        while ((bags * (price - material - piece)) / oe < goal - 1e-9) bags += 1;
        return bags;
      },
      'K24.units-the-chain-can-make': (q) => {
        const hours = cap(q, /has (\d+) hours/);
        // Minutes in the week that one frame takes at each station, spread over its machines.
        const slowest = Math.max(...['Cutting', 'Welding', 'Painting', 'Packing'].map((s) => at(q, s, 2) / at(q, s, 1) / (hours - at(q, s, 3))));
        return Math.min(60 / slowest, cap(q, /take ([\d,]+) frames/));
      },
      'K24.ratio-of-a-product': (q) => {
        const [cost = NaN, price = NaN, material = NaN] = rs(q);
        const hours = Number(/and ([\d.]+) hours at/.exec(q.prompt.text)![1]);
        // A month filled with gears against the cost of the month.
        return ((cap(q, /runs ([\d,]+) hours/) / hours) * (price - material)) / cost;
      },
      'K24.throughput-of-the-best-mix': (q) => {
        const p = ['Chairs', 'Tables', 'Shelves'].map((l) => ({ t: at(q, l, 1) - at(q, l, 2), m: at(q, l, 3), d: at(q, l, 4) }));
        const open = cap(q, /open for ([\d,]+) minutes/);
        let best = 0;
        for (let x = 0; x <= p[0]!.d; x++) for (let y = 0; y <= p[1]!.d; y++) {
          const left = open - x * p[0]!.m - y * p[1]!.m;
          if (left < 0) break;
          best = Math.max(best, x * p[0]!.t + y * p[1]!.t + Math.min(p[2]!.d, Math.floor(left / p[2]!.m)) * p[2]!.t);
        }
        return best;
      },
      'K24.price-for-a-ratio': (q) => {
        const [material = NaN, cost = NaN] = rs(q);
        const goal = Number(/ratio of ([\d.]+)\?/.exec(q.prompt.text)![1]);
        const perMinute = cost / cap(q, /runs ([\d,]+) minutes/);
        let price = 1;
        while ((price * (1 - pc(q)[0]! / 100) - material) / cap(q, /and (\d+) minutes in the furnace/) / perMinute < goal - 1e-9) price += 1;
        return price;
      },
      'K24.ratio-of-the-factory': (q) => {
        const [cost = NaN, ta = NaN, tb = NaN] = rs(q);
        const [open, ma, mb] = [cap(q, /runs ([\d,]+) minutes/), cap(q, /need (\d+) minutes a box/), cap(q, /and need (\d+) minutes\./)];
        const [da, db] = [cap(q, /most ([\d,]+) boxes/), cap(q, /and ([\d,]+) boxes of cakes/)];
        let best = 0;
        for (let x = 0; x <= da && x * ma <= open; x++) best = Math.max(best, x * ta + Math.min(db, Math.floor((open - x * ma) / mb)) * tb);
        return best / cost;
      },
      'K24.efficiency-of-the-week': (q) => {
        const [plan = NaN, actual = NaN] = rs(q);
        const made = cap(q, /made ([\d,]+) rods/) * cap(q, /rods of (\d+) standard/) + cap(q, /and ([\d,]+) plates/) * cap(q, /plates of (\d+) standard/);
        // Use of the minutes × planned cost against actual cost.
        return 100 * (made / cap(q, /open for ([\d,]+) minutes/)) * (plan / actual);
      },
      'K24.what-a-stop-of-the-bottleneck-costs': (q) => {
        const [, tb = NaN, , save = NaN] = rs(q);
        let [left, frames] = [cap(q, /still for (\d+) minutes/), 0];
        const m = cap(q, /window frames, at ₹ [\d,]+ for (\d+) minutes/);
        while (left >= m) { left -= m; frames += 1; }
        return frames * tb - save;
      },
      'K24.most-to-pay-for-outside-work': (q) => {
        const [, tb = NaN, , fetch = NaN] = rs(q);
        const [ma, mb] = [cap(q, /for (\d+) minutes of drilling/), cap(q, /valves, with ₹ [\d,]+ for (\d+) minutes/)];
        // As many pumps as free a whole number of valves.
        let pumps = 1;
        while ((pumps * ma) % mb !== 0) pumps += 1;
        return (((pumps * ma) / mb) * tb) / pumps - fetch;
      },
      'K24.gain-when-the-bottleneck-moves': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const [t = NaN, c1 = NaN, c2 = NaN] = rs(q);
        const plus = [...q.prompt.text.matchAll(/\*\* ([\d,]+) more units a week at (\w+)/g)].map((m) => ({ n: n(m[1]!), at: m[2]! }));
        const demand = cap(q, /take ([\d,]+) a week/);
        const value = (k: number) => {
          // k: bit 1 for the first offer, bit 2 for the second.
          const out = Math.min(demand, ...rows.map((r) => n(r[1]) + (k & 1 && plus[0]!.at === r[0] ? plus[0]!.n : 0) + (k & 2 && plus[1]!.at === r[0] ? plus[1]!.n : 0)));
          return out * t - (k & 1 ? c1 : 0) - (k & 2 ? c2 : 0);
        };
        return Math.max(...[1, 2, 3].map(value)) - value(0);
      },
      'K24.lost-by-the-throughput-ranking': (q) => {
        const [ta = NaN, tb = NaN, wa = NaN, wb = NaN] = rs(q);
        const open = cap(q, /with ([\d,]+) hours/);
        const h = [...q.prompt.text.matchAll(/and needs ([\d.]+) hours?/g)].map((m) => Number(m[1]));
        const plans = [{ t: (open / h[0]!) * ta, w: (open / h[0]!) * wa }, { t: (open / h[1]!) * tb, w: (open / h[1]!) * wb }];
        const chosen = plans[0]!.t > plans[1]!.t ? plans[0]! : plans[1]!;
        return Math.max(...plans.map((p) => p.t - p.w)) - (chosen.t - chosen.w);
      },
      'K24.profit-with-stock-at-material-cost': (q) => {
        const [price = NaN, material = NaN, vary = NaN, fixed = NaN] = rs(q);
        const [made, sold] = [cap(q, /made ([\d,]+) fans/), cap(q, /and sold ([\d,]+) at/)];
        // Everything spent in the month, less the material that lies in stock.
        return sold * price - (made * (material + vary) + fixed - (made - sold) * material);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each answer to the two offers turns up: one of them, and both', () => {
    const ways = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) ways.add(build<McqQuestion>(templates, 'K24.gain-when-the-bottleneck-moves', seed).explanation.split(':')[0]!);
    expect([...ways].sort()).toEqual(['Both offers together', 'The first offer alone']);
    expect(n(answerOf(build<McqQuestion>(templates, 'K24.gain-when-the-bottleneck-moves', 1)))).toBeGreaterThan(0);
  });

  it('the first offer alone wins often enough to be a real answer', () => {
    let first = 0;
    for (let seed = 1; seed <= 120; seed++) if (build<McqQuestion>(templates, 'K24.gain-when-the-bottleneck-moves', seed).explanation.startsWith('The first')) first += 1;
    expect(first).toBeGreaterThan(24);
  });

  it('one hour is not called one hours', () => {
    for (let seed = 1; seed <= 60; seed++) expect(build<McqQuestion>(templates, 'K24.lost-by-the-throughput-ranking', seed).prompt.text).not.toMatch(/ 1 hours/);
  });

  it('the wrong profit of the lesson check follows from its own slip', () => {
    expect(2400 - 2000 - 600 * 15).toBe(-8600);
    expect(JSON.stringify(pack)).toContain('A loss of ₹ 8,600');
  });
});
