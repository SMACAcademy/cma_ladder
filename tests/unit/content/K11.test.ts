import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K11.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K11';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const moves = (x: number) => `Profit ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;

describe('K11 shut down, sell or process further, and product mix: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'K11.effect-of-dropping-a-line': (q) => {
        const shown = at(q, 'Sales') - at(q, 'Variable cost') - at(q, 'Pay and hire for this line alone') - at(q, 'Share of general cost');
        expect(-shown).toBe(rs(q)[0]);
        return moves(-at(q, 'Share of general cost') - shown);
      },
      'K11.what-a-new-line-must-earn': (q) => {
        const [c, own, share, newOwn, once] = rs(q) as [number, number, number, number, number];
        const years = cap(q, /for (\d+) years\./);
        const need = n(answerOf(q));
        // Over all the years the firm is as well off with either line.
        expect(years * (need - newOwn - share) - once).toBe(years * (c - own - share));
        return need;
      },
      'K11.dropping-one-of-three-linked-products': (q) => {
        const [share, own, rent] = rs(q) as [number, number, number];
        const [down, up] = pc(q) as [number, number];
        const [p, k, r] = [at(q, 'P'), at(q, 'Q'), at(q, 'R')];
        const before = p + k + r - own - share;
        const after = p * (1 - down / 100) + k * (1 + up / 100) + rent - share;
        return moves(after - before);
      },
      'K11.close-for-the-season-or-for-good': (q) => {
        const [month, goes, again, end, sale, leave] = rs(q) as [number, number, number, number, number, number];
        let stay = end;
        for (let y = 0; y < cap(q, /for (\d+) more/); y++) for (let m = 0; m < cap(q, /only (\d+) months/); m++) stay += month - (m === 0 ? goes + again : 0);
        const go = sale - leave;
        return stay > go ? `Close for the season: better by ${inr(stay - go)}` : `Close for good: better by ${inr(go - stay)}`;
      },
      'K11.price-below-which-closing-is-cheaper': (q) => {
        const [v, fixed, saved, once, later] = rs(q) as [number, number, number, number, number];
        const [u, p] = [cap(q, /sell ([\d,]+) units/), n(answerOf(q))];
        expect(u * (p - v) - fixed).toBe(-(fixed - saved) - once - later);
        return p;
      },
      'K11.months-after-which-closing-pays': (q) => {
        const [each, fixed, saved, watch, close, start] = rs(q) as [number, number, number, number, number, number];
        const [u, m] = [cap(q, /to ([\d,]+) units a/), n(answerOf(q))];
        expect(m * (fixed - u * each)).toBe(m * (fixed - saved + watch) + close + start);
        return m;
      },
      'K11.which-quarters-to-close': (q) => {
        const [fixed, saved, restart] = rs(q) as [number, number, number];
        const c = rows(q).map((r) => n(r[1]));
        // Every plan of open and closed quarters, over ten years that follow each other.
        const year = (plan: readonly boolean[]) => {
          let total = 0;
          for (let i = 0; i < 40; i++) {
            const open = plan[i % 4]!;
            total += open ? c[i % 4]! - fixed : saved - fixed;
            if (open && !plan[(i + 3) % 4]!) total -= restart;
          }
          return total / 10;
        };
        const plans = Array.from({ length: 15 }, (_, k) => [0, 1, 2, 3].map((i) => ((k + 1) & (1 << i)) !== 0));
        return Math.max(...plans.map(year)) - year([true, true, true, true]);
      },
      'K11.further-processing-with-loss-of-weight': (q) => {
        const [, now, cost, later] = rs(q) as [number, number, number, number];
        const kg = cap(q, /gets ([\d,]+) kg/);
        return moves(kg * ((1 - pc(q)[0]! / 100) * later - now - cost));
      },
      'K11.lowest-price-for-the-finished-product': (q) => {
        const [, now, cost, pack1] = rs(q) as [number, number, number, number];
        const [kg, p] = [cap(q, /gets ([\d,]+) kg/), n(answerOf(q))];
        const out = (kg * (100 - pc(q)[0]!)) / 100;
        expect(out * (p - pack1) - kg * cost).toBeCloseTo(kg * now, 6);
        return p;
      },
      'K11.short-finishing-hours': (q) => {
        const hours = cap(q, /only ([\d,]+) hours/);
        const r = rows(q).map((x) => ({ kg: n(x[1]), gain: n(x[3]) - n(x[2]) - n(x[4]), h: n(x[5]) }));
        let best = 0;
        for (let x = 0; x <= r[0]!.kg; x += 10) for (let y = 0; y <= r[1]!.kg; y += 10) {
          const left = hours - x * r[0]!.h - y * r[1]!.h;
          if (left >= 0) best = Math.max(best, x * r[0]!.gain + y * r[1]!.gain + Math.min(r[2]!.kg, left / r[2]!.h) * r[2]!.gain);
        }
        return best;
      },
      'K11.one-more-joint-batch': (q) => {
        const [variable, , pa, further, , low] = rs(q) as [number, number, number, number, number, number];
        const [a, b] = [cap(q, /gives ([\d,]+) kg of A/), cap(q, /and ([\d,]+) kg of B/)];
        return moves(a * pa - a * further + b * low - variable);
      },
      'K11.order-for-one-joint-product': (q) => {
        const [variable, , further, , low, dump] = rs(q) as [number, number, number, number, number, number];
        const [a, b, kg, room] = [cap(q, /gives ([\d,]+) kg of A/), cap(q, /and ([\d,]+) kg of B/), cap(q, /wants ([\d,]+) kg/), cap(q, /up to ([\d,]+) kg/)];
        const p = n(answerOf(q));
        // At this price the order leaves nothing over.
        let money = kg * (p - further);
        let left = room;
        for (let made = 0; made < kg; made += a) {
          const sold = Math.min(left, b);
          left -= sold;
          money += sold * low - (b - sold) * dump - variable;
        }
        expect(money).toBe(0);
        return p;
      },
      'K11.land-for-four-crops': (q) => {
        const [wet, dry] = [cap(q, /has ([\d,]+) acres/), cap(q, /and ([\d,]+) acres of dry/)];
        const [r, s, m, g] = rows(q).map((x) => ({ c: n(x[1]), l: n(x[2]) })) as [{ c: number; l: number }, { c: number; l: number }, { c: number; l: number }, { c: number; l: number }];
        let best = 0;
        for (let a = r.l; a <= wet; a += 10) for (let b = s.l; a + b <= wet; b += 10) for (let x = m.l; x <= wet + dry - a - b - g.l; x += 10) best = Math.max(best, a * r.c + b * s.c + x * m.c + (wet + dry - a - b - x) * g.c);
        return best;
      },
      'K11.goods-sold-in-sets': (q) => {
        const [hours, limit, chairs] = [cap(q, /give ([\d,]+) hours/), cap(q, /Up to (\d+) sets/), cap(q, /with (\d+) chairs/)];
        let best = 0;
        for (let desks = 0; desks * at(q, 'Desk') <= hours; desks++) {
          const sets = Math.min(limit, Math.floor((hours - desks * at(q, 'Desk')) / (at(q, 'Table') + chairs * at(q, 'Chair'))));
          best = Math.max(best, desks * at(q, 'Desk', 2) + sets * (at(q, 'Table', 2) + chairs * at(q, 'Chair', 2)));
        }
        return best;
      },
      'K11.lost-sales-that-undo-a-closure': (q) => {
        const [c, own, rent, , , other] = rs(q) as [number, number, number, number, number, number];
        const share = Number.parseFloat(answerOf(q));
        for (const o of q.options) expect(o.text).toMatch(/^\d+%$/);
        expect((other * (100 - share)) / 100 + rent).toBeCloseTo(other + c - own, 4);
        return share;
      },
    },
  });

  intermediateChecks(templates, pack);

  it('both answers of the two-sided questions come up', () => {
    for (const [id, re] of [['K11.effect-of-dropping-a-line', /rises/], ['K11.dropping-one-of-three-linked-products', /rises/], ['K11.close-for-the-season-or-for-good', /season/], ['K11.further-processing-with-loss-of-weight', /rises/], ['K11.one-more-joint-batch', /rises/]] as const) {
      const yes = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => re.test(a)).length;
      expect(yes, id).toBeGreaterThan(35);
      expect(yes, id).toBeLessThan(165);
    }
  });

  it('the best plan of the year is one, two or three quarters, and may hold a quarter that looks fair', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 120; s++) {
      const q = build<McqQuestion>(templates, 'K11.which-quarters-to-close', s);
      const closed = rows(q).filter((r) => q.explanation.includes(r[0]!));
      seen.add(String(closed.length));
      if (closed.some((r) => n(r[1]) > rs(q)[1]!)) seen.add('fair one closed');
    }
    expect([...seen].sort()).toEqual(['1', '2', '3', 'fair one closed']);
  });
});
