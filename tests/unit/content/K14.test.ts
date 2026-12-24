import { describe, expect, it } from 'vitest';
import { CABINET, contribution, MC, MOST, pack } from '@/content/K/K14.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/K/K14';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const note = (q: Question, re: RegExp) => n(re.exec('conventions' in q ? q.conventions.join(' ') : '')?.[1]);
const rows = (q: Question) => q.prompt.tables?.[0]?.rows ?? [];
const change = (x: number) => `It ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;

describe('K14 transfer pricing, methods and the general rule: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K14.gain-at-marginal-cost-plus': (q) => {
        // Income at the price less what the units add to cost.
        const mc = rows(q).reduce((s, r) => s + (n(r[1]) * n(r[2])) / 100, 0);
        const units = cap(q, /needs ([\d,]+)/) * cap(q, /for (\d+) weeks/);
        return units * mc * (1 + (pc(q)[0] as number) / 100) - units * mc;
      },
      'K14.mark-up-on-marginal-cost': (q) => {
        const units = note(q, /output of ([\d,]+)/);
        const [v, f] = [at(q, 'Marginal cost per unit'), at(q, 'Fixed cost for the year')];
        const year = (units * v + f) * (1 + (pc(q)[0] as number) / 100);
        return (100 * (year - units * v)) / (units * v);
      },
      'K14.price-behind-the-results': (q) => {
        // With the price in place, the division reports the printed profit.
        const [p, profit] = rs(q) as [number, number];
        const [out, inside, t] = [cap(q, /sold ([\d,]+)/), cap(q, /sent ([\d,]+)/), n(answerOf(q))];
        const v = at(q, 'Variable cost of making, per unit');
        expect(out * (p - at(q, 'Selling cost per unit sold outside')) + inside * t - (out + inside) * v - at(q, 'Fixed cost for the year')).toBe(profit);
        return t;
      },
      'K14.contract-price-left-behind': (q) => {
        const start = /On 1 (\w+) (\d{4})/.exec(q.prompt.text)!;
        const from = new Date(`${start[1]} 1, ${start[2]}`);
        const months = (2027 - from.getFullYear()) * 12 + 3 - from.getMonth();
        const [old, , now] = rs(q) as [number, number, number];
        return cap(q, /takes ([\d,]+)/) * months * (old - now);
      },
      'K14.outside-offer-on-like-terms': (q) => {
        const [list, freight, fit] = rs(q) as [number, number, number];
        const net = list - (list * (pc(q)[0] as number)) / 100;
        const months = cap(q, /gives (\d+) months/);
        return net - (net * months * note(q, /worth ([\d.]+)%/)) / 100 + freight - fit;
      },
      'K14.least-price-when-the-outside-price-moves': (q) => {
        // Walk through every number of units sold outside, one at a time in hundreds.
        const table = rows(q).map((r) => [n(r[0]), n(r[1])] as const);
        const [capacity, v, wanted] = [cap(q, /can make ([\d,]+)/), rs(q)[0] as number, cap(q, /now wants ([\d,]+)/)];
        const most = (room: number) => {
          let top = 0;
          for (const [p, u] of table) for (let x = 0; x <= Math.min(u, room); x += 100) top = Math.max(top, x * (p - v));
          return top;
        };
        // At this price the seller is just as well off with the transfer.
        const t = n(answerOf(q));
        expect(wanted * (t - v) + most(capacity - wanted)).toBeCloseTo(most(capacity), 4);
        return t;
      },
      'K14.profit-shared-in-the-ratio-of-cost': (q) => {
        // Both divisions earn the same percentage on their own cost.
        const [price, a, b] = rows(q).map((r) => n(r[1])) as [number, number, number];
        const t = n(answerOf(q));
        expect((t - a) / a).toBeCloseTo((price - t - b) / b, 9);
        return t;
      },
      'K14.from-market-price-to-shared-profit': (q) => {
        const [s, a, b] = rows(q).map((r) => n(r[1])) as [number, number, number];
        const units = n(/Sales of ([\d,]+)/.exec(rows(q)[0]?.[0] ?? '')?.[1]);
        const now = units * (rs(q)[0] as number) - a;
        return change((a * s) / (a + b) - a - now);
      },
      'K14.monthly-bill-with-booked-capacity': (q) => {
        const [x, y] = [n(rows(q)[0]?.[1]), n(rows(q)[0]?.[2])];
        const [v, fixed] = [note(q, /cost is ₹ ([\d,]+) for/), note(q, /fixed cost is ₹ ([\d,]+)/)];
        return n(rows(q)[1]?.[1]) * v + fixed - (fixed * y) / (x + y);
      },
      'K14.dual-prices-with-stock-left': (q) => {
        const [high, low] = rs(q) as [number, number];
        const total = rows(q).reduce((s, r) => s + n(r[1]), 0);
        return total - cap(q, /year ([\d,]+)/) * (high - low);
      },
      'K14.fee-that-shares-the-gain': (q) => {
        // With this fee, both divisions are better off by the same sum.
        const [t, v] = rs(q) as [number, number];
        const [p, u, own] = rows(q).map((r) => [n(r[1]), n(r[2])]) as [[number, number], [number, number], [number, number]];
        const fee = n(answerOf(q));
        const maker = fee - u[0] * (t - v);
        const user = u[1] * (p[1] - own[1] - v) - fee - u[0] * (p[0] - own[0] - t);
        expect(maker).toBeCloseTo(user, 6);
        expect(maker).toBeGreaterThan(0);
        // Without the plan, the lower selling price would not suit the user.
        expect(u[1] * (p[1] - own[1] - t)).toBeLessThan(u[0] * (p[0] - own[0] - t));
        return fee;
      },
      'K14.return-when-volume-differs': (q) => {
        const [v, fixed, capital] = rs(q) as [number, number, number];
        const [r, by] = pc(q) as [number, number];
        const units = cap(q, /budget of ([\d,]+)/);
        const price = v + (fixed + (capital * r) / 100) / units;
        const taken = units * (1 + (/% more/.test(q.prompt.text) ? by : -by) / 100);
        return ((taken * price - taken * v - fixed) * 100) / capital;
      },
      'K14.price-that-keeps-residual-income': (q) => {
        // Income of the order, less everything it costs in the first year, is nil.
        const [tool, extra] = rs(q) as [number, number];
        const [wanted, spare, life, t] = [cap(q, /wants ([\d,]+)/), cap(q, /for only ([\d,]+)/), cap(q, /lasts (\d+)/), n(answerOf(q))];
        const cost = wanted * (at(q, 'Variable cost of an ordinary unit') + extra) + (wanted - spare) * at(q, 'Contribution on an outside sale') + tool / life + (tool * note(q, /charge is (\d+)%/)) / 100;
        expect(wanted * t - cost).toBeCloseTo(0, 4);
        return t;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways', () => {
    const up = Array.from({ length: 200 }, (_, i) => /rises/.test(answerOf(build<McqQuestion>(templates, 'K14.from-market-price-to-shared-profit', i + 1)))).filter(Boolean).length;
    expect(up).toBeGreaterThan(40);
    expect(up).toBeLessThan(160);
  });

  it('the outside price really changes when units go inside', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K14.least-price-when-the-outside-price-moves', seed);
      expect(q.working[0]!.text.split(':')[0]).not.toBe(q.working[1]!.text.split(':')[0]);
      expect(cellOf(q, q.prompt.tables![0]!.rows[0]![0]!)).toBeDefined();
    }
  });
});

describe('K14: no better plan is left open', () => {
  it('outside, only the listed prices may be charged', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(build<McqQuestion>(templates, 'K14.least-price-when-the-outside-price-moves', seed).conventions.join(' ')).toContain('One of the four prices');
    }
  });
  it('lesson: 3,000 cabinets inside gain more than the full order, and no other number gains more', () => {
    const best = (room: number) => Math.max(...contribution(room));
    const gain = (sent: number) => sent * (MOST - MC) - (best(CABINET.capacity) - best(CABINET.capacity - sent));
    let top = 0;
    for (let sent = 0; sent <= CABINET.wanted; sent += 100) if (gain(sent) > gain(top)) top = sent;
    expect([gain(CABINET.wanted), top, gain(top)]).toEqual([560_000, 3000, 700_000]);
    expect(JSON.stringify(pack.lesson)).toContain('= ₹ 7,00,000, more than the ₹ 5,60,000 of the full order');
  });
});
