import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F29.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F29';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** What the printed pair of companies pays and is worth. */
const pair = (q: McqQuestion) => {
  const [p, d, s] = rows(q) as [string[], string[], string[]];
  return { profit: n(p[1]), debt: n(d[1]), interest: (n(d[1]) * Number(/(\d+)%/.exec(d[0]!)![1])) / 100, equity: n(s[1]), plain: n(s[2]), x: pc(q)[0]! / 100 };
};

describe('F29 capital structure theories: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F29.value-by-the-net-income-approach': (q) => {
        const [e, d] = rs(q) as [number, number];
        const [kd, ke] = pc(q) as [number, number];
        const v = n(answerOf(q));
        expect((v - d) * (ke / 100) + d * (kd / 100)).toBeCloseTo(e, 2);
        return v;
      },
      'F29.value-of-equity-by-the-operating-income-approach': (q) => {
        const [e, d] = rs(q) as [number, number];
        const s = n(answerOf(q));
        expect((s + d) * (pc(q)[1]! / 100)).toBeCloseTo(e, 2);
        return s;
      },
      'F29.overall-cost-by-the-net-income-approach': (q) => {
        const [e, d] = rs(q) as [number, number];
        const [kd, ke] = pc(q) as [number, number];
        const s = (e - (d * kd) / 100) / (ke / 100);
        return (d / (s + d)) * kd + (s / (s + d)) * ke;
      },
      'F29.cost-of-equity-by-the-operating-income-approach': (q) => {
        const [e, d] = rs(q) as [number, number];
        const [kd, k0] = pc(q) as [number, number];
        const s = e / (k0 / 100) - d;
        return k0 + ((k0 - kd) * d) / s;
      },
      'F29.best-mix-by-the-traditional-view': (q) => {
        // Value of a yearly profit of 100 at each mix.
        const worth = rows(q).map((r) => [r[0]!, 100 / (n(r[0]) * (r[1] === '—' ? 0 : n(r[1])) + (100 - n(r[0])) * n(r[2]))] as const);
        const best = [...worth].sort((a, b) => b[1] - a[1])[0]![0];
        return best === '0%' ? 'No debt at all' : `${best} debt`;
      },
      'F29.cost-of-equity-by-modigliani-and-miller': (q) => {
        const [k0, d, kd] = pc(q) as [number, number, number];
        // Of a value of 100 the profit is k0; lenders take their part.
        return ((k0 - (d * kd) / 100) / (100 - d)) * 100;
      },
      'F29.cash-freed-by-arbitrage': (q) => {
        const p = pair(q);
        const cash = n(answerOf(q));
        expect(p.x * p.profit - p.x * p.interest).toBeCloseTo(p.x * (p.profit - p.interest), 6);
        expect(cash + p.x * p.plain).toBeCloseTo(p.x * p.equity + p.x * p.debt, 6);
        return cash;
      },
      'F29.added-income-from-arbitrage': (q) => {
        const p = pair(q);
        const slice = (p.x * p.equity + p.x * p.debt) / p.plain;
        return slice * p.profit - p.x * p.profit;
      },
      'F29.arbitrage-in-the-other-direction': (q) => {
        const p = pair(q);
        return p.x * p.plain - p.x * p.equity - p.x * p.debt;
      },
      'F29.value-with-debt-and-tax': (q) => {
        const [e, d] = rs(q) as [number, number];
        const [kd, t, k] = pc(q) as [number, number, number];
        // Flows to all holders: profit taxed as if there were no debt, and the tax saved each year for ever.
        return (e - (e * t) / 100) / (k / 100) + ((((d * kd) / 100) * t) / 100) / (kd / 100);
      },
      'F29.cost-of-equity-with-debt-and-tax': (q) => {
        const [k, d, kd, t] = pc(q) as [number, number, number, number];
        // Value 100: without debt it would be 100 less tax saved, and holders get k on that part and kd on the saving.
        const saved = (d * t) / 100;
        const flow = ((100 - saved) * k) / 100 + (saved * kd) / 100;
        return ((flow - (d * kd) / 100) / (100 - d)) * 100;
      },
      'F29.overall-cost-with-debt-and-tax': (q) => {
        const [k, d, , t] = pc(q) as [number, number, number, number];
        return ((100 - (d * t) / 100) * k) / 100;
      },
      'F29.best-debt-by-the-trade-off': (q) => {
        const net = rows(q).map((r) => [r[0]!, (n(r[0]) * pc(q)[0]!) / 100 - (r[1] === 'Nil' ? 0 : n(r[1]))] as const);
        return [...net].sort((a, b) => b[1] - a[1])[0]![0];
      },
      'F29.new-shares-by-the-pecking-order': (q) => cap(q, /needs ₹ (\d+)/) + cap(q, /dividend of ₹ (\d+)/) - cap(q, /tax is ₹ (\d+)/) - cap(q, /up to ₹ (\d+)/),
    },
  });
  financeChecks(templates, pack);

  it('traditional view: the overall cost falls to the best mix and rises beyond it, and the best mix varies', () => {
    const best = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F29.best-mix-by-the-traditional-view', seed);
      const k = rows(q).map((r) => (n(r[0]) * (r[1] === '—' ? 0 : n(r[1])) + (100 - n(r[0])) * n(r[2])) / 100);
      const low = k.indexOf(Math.min(...k));
      k.forEach((x, i) => i > 0 && (i <= low ? expect(x, `seed ${seed}`).toBeLessThan(k[i - 1]!) : expect(x, `seed ${seed}`).toBeGreaterThan(k[i - 1]!)));
      best.add(low);
    }
    expect(best.has(0)).toBe(false);
    expect(best.size).toBeGreaterThanOrEqual(2);
  });

  it('pecking order: the new shares never equal what profit and debt give', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F29.new-shares-by-the-pecking-order', seed);
      expect(2 * n(answerOf(q)), `seed ${seed}`).not.toBe(cap(q, /needs ₹ (\d+)/));
    }
  });
});
