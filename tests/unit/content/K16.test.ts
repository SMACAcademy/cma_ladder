import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K16.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K16';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** Share in value of each part, from the printed table: walk part by part, wish by wish. */
function shares(q: McqQuestion): Record<string, number> {
  const t = q.prompt.tables![0]!;
  const out: Record<string, number> = {};
  for (const r of t.rows) t.head.forEach((h, i) => { if (i >= 2 && r[i] !== '—') out[h] = (out[h] ?? 0) + n(r[1]) * n(r[i]); });
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v / 100]));
}
const costOf = (q: McqQuestion) => Object.fromEntries(rows(q, 1).map((r) => [r[0]!, n(r[1])]));

describe('K16 target costing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K16.target-cost-from-a-return': (q) => {
        const [price, plant] = rs(q) as [number, number];
        const units = cap(q, /that price ([\d,]+)/);
        const [w, r] = pc(q) as [number, number];
        // Working capital for one unit is a share of its price.
        return price - (r / 100) * (plant / units + (w * price) / 100);
      },
      'K16.target-cost-behind-the-shop-price': (q) => {
        const [shop, freight] = rs(q) as [number, number];
        const [m, k, a, p] = pc(q) as [number, number, number, number];
        // Build the shop price up again from the answer.
        const cost = n(answerOf(q));
        const own = (cost + freight) / (1 - a / 100 - p / 100);
        expect((own * (1 + k / 100)) / (1 - m / 100)).toBeCloseTo(shop, 4);
        return cost;
      },
      'K16.target-cost-for-a-profit-after-tax': (q) => {
        const cost = n(answerOf(q));
        const [money, price] = rs(q) as [number, number];
        const [r, t] = pc(q) as [number, number];
        const profit = (price - cost) * cap(q, /sell ([\d,]+)/);
        expect(profit - (profit * t) / 100).toBeCloseTo((money * r) / 100, 3);
        return cost;
      },
      'K16.cost-cut-needed-in-percent': (q) => {
        const cost = add(rows(q).map((r) => n(r[1])));
        const price = rs(q)[0]!;
        return ((cost - price + (price * pc(q)[0]!) / 100) / cost) * 100;
      },
      'K16.target-and-the-part-left-open': (q) => {
        const [cost, price, profit, reach] = rs(q) as [number, number, number, number];
        // At the launch the unit earns the profit less the part left open.
        const launch = cost - reach;
        return /strategic/.test(q.prompt.text) ? profit - (price - launch) : launch;
      },
      'K16.value-index-of-one-part': (q) => {
        const name = /the part “(.+?)”/.exec(q.prompt.text)![1]!;
        const c = costOf(q);
        expect(add(Object.values(shares(q)))).toBeCloseTo(100, 9);
        return (shares(q)[name]! * add(Object.values(c))) / (100 * c[name]!);
      },
      'K16.part-to-look-at-first': (q) => {
        const [s, c] = [shares(q), costOf(q)];
        const order = Object.keys(c).sort((a, b) => s[a]! * c[b]! - s[b]! * c[a]!);
        expect(s[order[1]!]! / c[order[1]!]!).toBeGreaterThan(s[order[0]!]! / c[order[0]!]!);
        return order[0]!;
      },
      'K16.cut-asked-of-one-part': (q) => {
        const name = /cost of “(.+?)”/.exec(q.prompt.text)![1]!;
        expect(add(rows(q).map((r) => n(r[1])))).toBeCloseTo(100, 9);
        const all = add(rows(q).map((r) => n(r[2])));
        expect(all).toBeGreaterThan(rs(q)[0]!);
        return at(q, name, 2) - (rs(q)[0]! / 100) * at(q, name, 1);
      },
      'K16.gap-left-after-the-ideas': (q) => {
        const [est, target] = rs(q) as [number, number];
        const life = cap(q, /make ([\d,]+)/);
        // Work for the whole life, then come back to one unit.
        const good = rows(q).filter((r) => r[3]!.includes('not notice') && n(r[1]) * life > (r[2] === 'Nil' ? 0 : n(r[2])));
        expect(good).toHaveLength(2);
        return ((est - target) * life - add(good.map((r) => n(r[1]) * life - n(r[2])))) / life;
      },
      'K16.minutes-to-be-saved-on-a-unit': (q) => {
        const [profit, adv, price, material, fixed, , wage, voh] = rs(q) as number[];
        const units = cap(q, /sell ([\d,]+) at/);
        const now = cap(q, /takes (\d+) minutes/);
        const left = now - n(answerOf(q));
        // With the shorter time the profit wanted comes out.
        expect(units * (price! - material! - (left / 60) * (wage! + voh!)) - fixed! - adv!).toBeCloseTo(profit!, 2);
        return now - left;
      },
      'K16.still-to-find-after-a-new-machine': (q) => {
        const units = cap(q, /sells ([\d,]+)/);
        const [price, cost] = rs(q) as [number, number];
        const [cut, up, scrap] = pc(q) as [number, number, number];
        const saved = at(q, 'Wages') * (up / (100 + up)) + (at(q, 'Material') * scrap) / 100 - cost * 0.3;
        return units * price * (cut / 100) - saved;
      },
      'K16.variable-cost-that-a-full-plant-allows': (q) => {
        const units = cap(q, /turn out ([\d,]+)/);
        const line = rows(q).find((r) => n(r[1]) === units)!;
        const [, v, f, jump] = rs(q) as number[];
        const allowed = v! - n(answerOf(q));
        // At the allowed variable cost the full plant earns the wanted share of sales.
        const profit = units * (n(line[0]) - allowed) - f! - jump!;
        expect((100 * profit) / (units * n(line[0]))).toBeCloseTo(pc(q)[0]!, 1);
        return v! - (n(line[0]) * (1 - pc(q)[0]! / 100) - (f! + jump!) / units);
      },
      'K16.price-with-the-smallest-gap': (q) => {
        const [v, f, p] = rs(q) as [number, number, number];
        const gaps = rows(q).map((r) => [r[0]!, v + (f + p) / n(r[1]) - n(r[0])] as const).sort((a, b) => a[1] - b[1]);
        expect(gaps[0]![1]).toBeGreaterThan(0);
        expect(gaps[1]![1] - gaps[0]![1]).toBeGreaterThan(1.9);
        return gaps[0]![0];
      },
      'K16.target-cost-at-the-larger-volume': (q) => {
        const u = cap(q, /sells ([\d,]+)/);
        const [p, each] = rs(q) as [number, number];
        const [cut, up] = pc(q) as [number, number];
        const more = u + (u * up) / 100;
        return (more * (p - (p * cut) / 100) - u * each) / more;
      },
      'K16.cost-after-steps-of-kaizen': (q) => {
        const [, m, c] = rs(q) as [number, number, number];
        return m + c * (1 - pc(q)[0]! / 100) ** (/after three/.test(q.prompt.text) ? 3 : 2);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each of the first three prices comes up as the best one', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'K16.price-with-the-smallest-gap', seed);
      seen.add(rows(q).findIndex((r) => r[0] === answerOf(q)));
    }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });
});
