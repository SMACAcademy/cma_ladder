import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K12.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/K/K12';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables?.[0]?.rows ?? [];
const line = (q: Question) => ({ a: cap(q, /P = ([\d,]+) −/), k: cap(q, /Q ÷ (\d+)/) });

/** Every price in steps of ₹ 1 (or ₹ 0.50) is tried; the one with the highest contribution is given back. */
function tryPrices(a: number, k: number, cost: number, limit = Infinity) {
  let best = { price: 0, units: 0, earns: -Infinity };
  for (let price = cost; price <= a; price += 0.5) {
    const units = k * (a - price);
    if (units > limit + 1e-9) continue;
    const earns = units * (price - cost);
    if (earns > best.earns + 1e-9) best = { price, units, earns };
  }
  return best;
}
const through = (p1: number, q1: number, p2: number, q2: number) => {
  const k = Math.abs(q1 - q2) / Math.abs(p1 - p2);
  return { k, a: p1 + q1 / k };
};

describe('K12 pricing decisions: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K12.volume-for-a-proposal': (q) => {
        const money = rs(q);
        const [price, target, advert] = [money[0]!, money.at(-1)!, money.at(-2)!];
        const extra = money.length === 4 ? money[1]! : 0;
        const units = n(answerOf(q));
        const profit = units * (price * (1 - pc(q)[0]! / 100) - extra - at(q, 'Variable cost per unit')) - at(q, 'Fixed cost for the year') - advert;
        expect(profit).toBeCloseTo(target, 4);
        return units;
      },
      'K12.fall-in-units-a-price-rise-can-bear': (q) => {
        const [price, v] = rs(q) as [number, number];
        const units = cap(q, /sells ([\d,]+)/);
        const next = price * (1 + pc(q)[0]! / 100);
        // Lose units in thousandths of a percent until the old contribution is no longer reached.
        const wanted = units * (price - v);
        let lost = 0;
        while (units * (1 - (lost + 0.001) / 100) * (next - v) >= wanted - 1e-6) lost += 0.001;
        expect(Math.abs(n(answerOf(q)) - lost)).toBeLessThan(0.0065);
        return n(answerOf(q));
      },
      'K12.units-on-the-demand-line': (q) => {
        const [p1, p2, p3] = rs(q) as [number, number, number];
        const { a, k } = through(p1, cap(q, /sold ([\d,]+)/), p2, cap(q, /had sold ([\d,]+)/));
        return k * (a - p3);
      },
      'K12.best-price-from-two-years': (q) => {
        const [p1, p2, v] = rs(q) as [number, number, number];
        const { a, k } = through(p1, cap(q, /sells ([\d,]+)/), p2, cap(q, /shows that ([\d,]+)/));
        return tryPrices(a, k, v).price;
      },
      'K12.profit-missed-at-a-cost-plus-price': (q) => {
        const [v, fixed, price] = rs(q) as [number, number, number];
        const { a, k } = line(q);
        const units = cap(q, /output of ([\d,]+)/);
        expect(k * (a - price)).toBeCloseTo(units, 6);
        expect((v + fixed / units) * (1 + pc(q)[0]! / 100)).toBeCloseTo(price, 6);
        return tryPrices(a, k, v).earns - units * (price - v);
      },
      'K12.best-price-after-a-cost-rise': (q) => {
        const { a, k } = line(q);
        const [now, before, after] = rs(q) as [number, number, number];
        expect(tryPrices(a, k, before).price).toBe(now);
        return tryPrices(a, k, after).price;
      },
      'K12.best-price-with-a-capacity-step': (q) => {
        const { a, k } = line(q);
        const [v, hire] = rs(q) as [number, number];
        const room = cap(q, /can make ([\d,]+)/);
        const [small, big] = [tryPrices(a, k, v, room), tryPrices(a, k, v, 2 * room)];
        return big.earns - hire > small.earns ? big.price : small.price;
      },
      'K12.price-for-the-same-contribution-per-hour': (q) => {
        const wage = n(/at ₹ (\d+)/.exec(rows(q)[1]?.[0] ?? '')?.[1]);
        const [ma, mb, la, lb] = [n(rows(q)[0]?.[1]), n(rows(q)[0]?.[2]), n(rows(q)[1]?.[1]), n(rows(q)[1]?.[2])];
        const t = n(answerOf(q));
        // 60 hours on either model leave the same.
        expect((60 / (lb / wage)) * (t - mb - lb)).toBeCloseTo((60 / (la / wage)) * (rs(q)[0]! - ma - la), 6);
        return t;
      },
      'K12.price-for-a-return-with-working-capital': (q) => {
        const units = cap(q, /make ([\d,]+)/);
        const t = n(answerOf(q));
        const cost = units * at(q, 'Variable cost per unit') + at(q, 'Fixed cost for the year');
        const capital = (rs(q)[0]! * pc(q)[0]!) / 100 + cost * (cap(q, /needed for (\d+)/) / 12);
        expect((100 * (units * t - cost)) / capital).toBeCloseTo(pc(q)[1]!, 6);
        return t;
      },
      'K12.most-a-buyer-would-accept': (q) => {
        const [rival, fit] = rs(q) as [number, number];
        const years = cap(q, /last (\d+) years/);
        const t = n(answerOf(q));
        const life = (c: number) => years * rows(q).reduce((s, r) => s + n(r[c]), 0);
        expect(t + fit + life(2)).toBe(rival + life(1));
        return t;
      },
      'K12.lowest-bid-with-a-team-that-is-kept': (q) => {
        // Money of the firm with the job, against its money without it.
        const without = at(q, 'The same fittings, if sold as scrap') + at(q, 'Contribution of the repair contract') - at(q, 'Wages of the skilled team');
        const withJob = -at(q, 'Steel to be bought') - at(q, 'Wages of helpers, taken on for this job') - at(q, 'Wages of the skilled team');
        return without - withJob;
      },
      'K12.bid-with-a-chance-of-winning': (q) => {
        const cost = rs(q)[0]!;
        const worth = rows(q).map((r) => (n(r[0]) - cost) * n(r[1]));
        return n(rows(q)[worth.indexOf(Math.max(...worth))]?.[0]);
      },
      'K12.lowest-price-from-departmental-hours': (q) => {
        const [material, monthly] = rs(q) as [number, number];
        const [units, months] = [cap(q, /order for ([\d,]+)/), cap(q, /over (\d+) months/)];
        const idle = /workers of the (\w+) Department/.exec(q.prompt.text)![1];
        let total = units * material + monthly * months;
        for (const r of rows(q)) total += units * n(r[1]) * n(r[3]) + (r[0] === idle ? 0 : units * n(r[1]) * n(r[2]));
        return total / units;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the machine is hired in some questions and not in others', () => {
    const yes = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'K12.best-price-with-a-capacity-step', i + 1).working[3]!.text.startsWith('Hire')).filter(Boolean).length;
    expect(yes).toBeGreaterThan(40);
    expect(yes).toBeLessThan(160);
  });
});

describe('K12: questions that leave no better plan open', () => {
  it('a best price is not taken far outside the two prices that were seen, and a new price is tried first', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K12.best-price-from-two-years', seed);
      const [p1, p2] = rs(q) as [number, number];
      const answer = n(answerOf(q));
      const [low, high] = [Math.min(p1, p2), Math.max(p1, p2)];
      expect(answer).toBeGreaterThanOrEqual(low - 2 * (high - low));
      expect(answer).toBeLessThanOrEqual(high + 2 * (high - low));
      expect(q.explanation.includes('tried in one region first')).toBe(answer < low || answer > high);
    }
  });
  it('the machine is hired for whole years, and castings are not asked of goods without metal', () => {
    for (let seed = 1; seed <= 100; seed++) {
      expect(build<McqQuestion>(templates, 'K12.best-price-with-a-capacity-step', seed).conventions.join(' ')).toContain('only for whole years');
      expect(build<McqQuestion>(templates, 'K12.lowest-price-from-departmental-hours', seed).prompt.text).toMatch(/fan|cooker|folding chair|almirah/);
    }
  });
});
