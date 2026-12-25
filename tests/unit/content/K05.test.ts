import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K05';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const down = (xs: number[]) => [...xs].sort((a, b) => b - a);

describe('K05 quality in a competitive market: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K05.extra-units-that-pay-for-quality': (q) => {
        const [price, c, more, fixed] = rs(q) as [number, number, number, number];
        const now = cap(q, /sells ([\d,]+)/);
        const x = n(answerOf(q));
        // With these units, profit is just what it was, by the full account of sales and variable cost.
        const cost = price - c;
        expect((now + x) * (price - cost - more) - fixed).toBeCloseTo(now * (price - cost), 4);
        return (now * more + fixed) / (c - more);
      },
      'K05.better-quality-or-a-price-cut': (q) => {
        const [c, cut, more, fixed] = rs(q) as [number, number, number, number];
        const now = cap(q, /sells ([\d,]+)/);
        const back = [...q.prompt.text.matchAll(/win back ([\d,]+)/g)].map((m) => n(m[1]));
        const d = (now + back[1]!) * (c - more) - fixed - (now + back[0]!) * (c - cut);
        return `${d > 0 ? 'Better quality' : 'Price cut'}, by ₹ ${Math.round(Math.abs(d)).toLocaleString('en-IN')}`;
      },
      'K05.cost-share-of-the-vital-two': (q) => {
        const cost = down(rows(q).map((r) => n(r[1]) * n(r[2])));
        return (1 - add(cost.slice(2)) / add(cost)) * 100;
      },
      'K05.fewest-faults-that-cover-the-cost': (q) => {
        const goal = pc(q)[0]!;
        const cost = rows(q).map((r) => [r[0]!, n(r[1]) * n(r[2])] as const).sort((a, b) => b[1] - a[1]);
        const all = add(cost.map((x) => x[1]));
        const chosen = new Set<string>();
        for (let sum = 0, i = 0; (100 * sum) / all < goal; i++) { sum += cost[i]![1]; chosen.add(cost[i]![0]); }
        const names = rows(q).map((r) => r[0]!).filter((x) => chosen.has(x));
        const text = `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
        return text[0]!.toUpperCase() + text.slice(1);
      },
      'K05.which-cure-first': (q) => {
        const net = rows(q).map((r) => [r[0]!, (n(r[1]) * n(r[2])) / 100 - n(r[3])] as const).sort((a, b) => b[1] - a[1]);
        expect(net[0]![1]).toBeGreaterThan(0);
        return net[0]![0][0]!.toUpperCase() + net[0]![0].slice(1);
      },
      'K05.profit-share-of-the-large-buyers': (q) => {
        const [o, v] = rs(q) as [number, number];
        const p = rows(q).map((r) => (n(r[1]) * pc(q)[0]!) / 100 - n(r[2]) * o - n(r[3]) * v);
        for (const [i, name] of ['Large', 'Middle', 'Small'].entries()) if (p[i]! < 0) expect(q.explanation.toLowerCase()).toContain(`${name.toLowerCase()} buyers`);
        return (p[0]! / add(p)) * 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the remark on groups with a loss follows from the figures', () => {
    const seen = new Set<boolean>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K05.profit-share-of-the-large-buyers', seed);
      const [o, v] = rs(q) as [number, number];
      const loss = rows(q).some((r) => (n(r[1]) * pc(q)[0]!) / 100 - n(r[2]) * o - n(r[3]) * v <= 0);
      expect(q.explanation.includes('No group brings a loss')).toBe(!loss);
      expect(q.explanation).not.toContain('only');
      seen.add(loss);
    }
    expect(seen.size).toBe(2);
  });

  it('quality and the price cut both win at times', () => {
    const wins = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'K05.better-quality-or-a-price-cut', i + 1)).startsWith('Better'));
    const share = wins.filter(Boolean).length / wins.length;
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.7);
  });
});
