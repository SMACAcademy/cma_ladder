import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K01';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => {
  const r = Math.round(x * 100) / 100;
  return `₹ ${r.toLocaleString('en-IN', Number.isInteger(r) ? {} : { minimumFractionDigits: 2 })}`;
};
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)));

describe('K01 strategic cost management: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K01.how-much-dearer-than-the-rival': (q) => {
        const [sales, own] = rs(q) as [number, number];
        const theirs = (sales - (sales * pc(q)[0]!) / 100) / cap(q, /for ([\d,]+) /);
        return Math.round((1000 * (own - theirs)) / theirs) / 10;
      },
      'K01.gap-in-the-work-both-firms-do': (q) => {
        const [, conversion] = rows(q) as [number[], number[]];
        return rupee(conversion[0]! - cap(q, /conversion cost of ₹ ([\d,]+) a unit/) - conversion[1]!);
      },
      'K01.gain-from-a-smaller-range': (q) => {
        const [each, c] = rs(q) as [number, number];
        const units = cap(q, /sell ([\d,]+) units/);
        const gone = units - units * (pc(q)[0]! / 100);
        return rupee(cap(q, /The ([\d,]+) slowest/) * each - gone * c);
      },
      'K01.gap-that-experience-does-not-explain': (q) => {
        const [own, rival] = rs(q) as [number, number];
        let cost = own;
        for (let made = q.prompt.text.includes('eight') ? 8 : q.prompt.text.includes('four') ? 4 : 2; made > 1; made /= 2) cost = (cost * pc(q)[0]!) / 100;
        return rupee(cost - rival);
      },
      'K01.use-of-plant-that-matches-the-rival': (q) => {
        const [fixed, variable, target] = rs(q) as [number, number, number];
        const all = cap(q, /can make ([\d,]+)/);
        // Try each use until the unit cost fits.
        for (let p = 1; p <= 100; p++) if (Math.abs(variable + fixed / ((all * p) / 100) - target) < 1e-6) return p;
        return NaN;
      },
      'K01.net-saving-from-a-better-input': (q) => {
        const [extra, rework, repair] = rs(q) as [number, number, number];
        const [w0, g0, w1, g1] = pc(q) as [number, number, number, number];
        const units = cap(q, /makes ([\d,]+) units/);
        const now = (units * (w0 * rework + g0 * repair)) / 100;
        return rupee(now - (units * (w1 * rework + g1 * repair)) / 100 - units * extra);
      },
      'K01.new-price-that-shares-the-gain': (q) => {
        const [price, run, tool, saved] = rs(q) as [number, number, number, number];
        const cost = run + tool / cap(q, /for ([\d,]+) parts/);
        // At this price both sides gain the same.
        const p = Number(answerOf(q).replace(/[^\d.]/g, ''));
        expect(p - price - cost).toBeCloseTo(price + saved - p, 6);
        return rupee((price + cost + price + saved) / 2);
      },
      'K01.gain-from-something-special': (q) => {
        const [price, cost, extra, fixed, more] = rs(q) as [number, number, number, number, number];
        const [u, gone] = [cap(q, /sells ([\d,]+) /), cap(q, /and ([\d,]+) buyers/)];
        return rupee((u - gone) * (price + more - cost - extra) - fixed - u * (price - cost));
      },
      'K01.least-extra-price-for-something-special': (q) => {
        const [, c, unit, fixed] = rs(q) as [number, number, number, number];
        const u = cap(q, /sells ([\d,]+) /);
        const after = u - (u * pc(q)[0]!) / 100;
        const x = Number(answerOf(q).replace(/[^\d.]/g, ''));
        expect(after * (c + x - unit) - fixed).toBeCloseTo(u * c, 4);
        return rupee((u * c + fixed) / after - c + unit);
      },
      'K01.profit-when-the-rival-only-breaks-even': (q) => {
        const [u, v, f] = rows(q) as [number[], number[], number[]];
        return rupee(u[0]! * (v[1]! + f[1]! / u[1]! - v[0]! - f[0]! / u[0]!));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the widest gap in rupees is neither the largest cost nor the widest gap in per cent', () => {
    const right = new Set<string>();
    for (let seed = 1; seed <= 150; seed++) {
      const q = build<McqQuestion>(templates, 'K01.widest-gap-behind-the-percentages', seed);
      const [a, b] = rs(q) as [number, number];
      const t = rows(q) as [number, number][];
      const gaps = t.map(([x, y]) => x * a - y * b);
      const best = gaps.indexOf(Math.max(...gaps));
      expect(answerOf(q)).toBe(q.prompt.tables![0]!.rows[best]![0]);
      for (const col of [0, 1] as const) expect(t.reduce((s, r) => s + r[col], 0)).toBe(100);
      right.add(answerOf(q));
    }
    expect(right.size).toBeGreaterThanOrEqual(4);
  });
});
