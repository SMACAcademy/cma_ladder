import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C34.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C34';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const move = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ${inr(x)}`;
const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => n(c)));

describe('C34 pricing decisions and special orders: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C34.price-for-a-margin-on-sales': (q) => {
        const p = n(answerOf(q));
        expect(((p - rs(q)[0]! - rs(q)[1]!) / p) * 100).toBeCloseTo(pc(q)[0]!, 6);
        return p;
      },
      'C34.price-for-a-return-on-capital': (q) => {
        const [capital, variable, fixed] = rs(q) as [number, number, number];
        const [p, u] = [n(answerOf(q)), cap(q, /sell ([\d,]+) units/)];
        expect(((p * u - variable * u - fixed) / capital) * 100).toBeCloseTo(pc(q)[0]!, 6);
        return p;
      },
      'C34.price-after-costs-rise': (q) => {
        const u = cap(q, /sells ([\d,]+) units/);
        const [price, m, w, o, rent] = rs(q) as [number, number, number, number, number];
        const [a, b] = pc(q) as [number, number];
        const p = n(answerOf(q));
        const cost = m * (1 + a / 100) + w * (1 + b / 100) + o + rent / u;
        expect(p / cost).toBeCloseTo(price / (m + w + o), 9);
        return p;
      },
      'C34.price-on-a-machine-hour-basis': (q) => {
        const [material, wage] = rs(q) as [number, number];
        const cost = material + cap(q, /(\d+) labour hours/) * wage + cap(q, /and (\d+) machine hours/) * (at(q, 'Overhead') / at(q, 'Machine hours'));
        return cost + (cost * pc(q)[0]!) / 100;
      },
      'C34.price-when-capital-moves-with-sales': (q) => {
        const [cost, plant] = rs(q) as [number, number];
        const [w, r] = pc(q) as [number, number];
        const p = n(answerOf(q));
        const sales = p * cap(q, /sell ([\d,]+) units/);
        expect((100 * (sales - cost)) / (plant + (sales * w) / 100)).toBeCloseTo(r, 6);
        return p;
      },
      'C34.lower-price-for-the-same-profit': (q) => {
        const [variable, price, advert] = rs(q) as [number, number, number];
        const p = n(answerOf(q));
        expect(p).toBeLessThan(price);
        expect(cap(q, /could sell ([\d,]+)/) * (p - variable) - advert).toBeCloseTo(cap(q, /would sell ([\d,]+)/) * (price - variable), 4);
        return p;
      },
      'C34.best-price-from-demand': (q) => {
        const v = rs(q)[0]!;
        const all = rows(q).map((r) => r[1]! * (r[0]! - v));
        return q.prompt.tables![0]!.rows[all.indexOf(Math.max(...all))]![0]!;
      },
      'C34.higher-price-under-a-sales-ceiling': (q) => {
        const [limit, v, p1, p2] = rs(q) as [number, number, number, number];
        return (limit / p1) * v - (limit / p2) * v;
      },
      'C34.result-with-the-order': (q) => {
        const [price, v, fixed, offer, pack_] = rs(q) as [number, number, number, number, number];
        const x = cap(q, /sells ([\d,]+) units/) * (price - v) + cap(q, /for ([\d,]+) more/) * (offer - v - pack_) - fixed;
        return `${x > 0 ? 'Profit' : 'Loss'} of ${inr(x)}`;
      },
      'C34.order-price-for-an-overall-profit': (q) => {
        const [price, v, saved, fixed, target] = rs(q) as [number, number, number, number, number];
        const p = n(answerOf(q));
        expect(cap(q, /sells ([\d,]+) units/) * (price - v) + cap(q, /order for ([\d,]+)/) * (p - v + saved) - fixed).toBe(target);
        return p;
      },
      'C34.lowest-bid-for-a-one-off-job': (q) => {
        const [material, pay, tool, scrap] = rs(q) as [number, number, number, number];
        return material + pay + (pay * at(q, 'Variable overhead')) / at(q, 'Direct wages') + tool - scrap;
      },
      'C34.order-beyond-capacity-with-overtime': (q) => {
        const [offer, v, wrap, premium, guard] = rs(q) as [number, number, number, number, number];
        const [spare, order] = [cap(q, /capacity for ([\d,]+)/), cap(q, /unit for ([\d,]+) units, all/)];
        return move(order * offer - order * v - order * wrap - (order - spare) * premium - guard);
      },
      'C34.which-of-three-offers': (q) => {
        const v = rs(q)[0]!;
        const gain = rows(q).map((r) => r[1]! * r[2]! - r[1]! * v - r[3]!);
        expect(Math.max(...rows(q).map((r) => r[1]!))).toBeLessThanOrEqual(12_000);
        return Math.max(...gain) > 0 ? q.prompt.tables![0]!.rows[gain.indexOf(Math.max(...gain))]![0]! : 'None of them';
      },
      'C34.export-price-with-agent-and-incentive': (q) => {
        const [v, freight, want] = rs(q) as [number, number, number];
        const p = n(answerOf(q));
        expect(p - (p * pc(q)[0]!) / 100 + (p * (pc(q)[1] ?? 0)) / 100 - v - freight).toBeCloseTo(want, 6);
        return p;
      },
      'C34.lowest-price-in-a-slump': (q) => {
        const [v, fixed, going, closing] = rs(q) as [number, number, number, number];
        const p = n(answerOf(q));
        // Working and closing leave the same loss.
        expect(cap(q, /sell ([\d,]+) units/) * (p - v) - fixed).toBe(-going - closing);
        return p;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every kind of answer comes up', () => {
    const spread = (id: string, of: (s: string) => string, least: number, kinds: number) => {
      const got = Array.from({ length: 200 }, (_, i) => of(answerOf(build<McqQuestion>(templates, id, i + 1))));
      const counts = [...new Set(got)].map((x) => got.filter((y) => y === x).length);
      expect(counts.length, id).toBe(kinds);
      expect(Math.min(...counts), `${id}: ${counts.join(' ')}`).toBeGreaterThanOrEqual(least);
    };
    spread('C34.result-with-the-order', (s) => s.split(' ')[0]!, 40, 2);
    spread('C34.order-beyond-capacity-with-overtime', (s) => s.split(' ')[0]!, 40, 2);
    spread('C34.which-of-three-offers', (s) => s, 20, 4);
    // The best price stands at each place of the table.
    const places = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'C34.best-price-from-demand', i + 1)).map((q) => q.prompt.tables![0]!.rows.findIndex((r) => r[0] === answerOf(q)));
    for (const p of [0, 1, 2, 3]) expect(places.filter((x) => x === p).length, `place ${p} of ${places.join('')}`).toBeGreaterThanOrEqual(12);
  });
});
