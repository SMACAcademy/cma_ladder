import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C36.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C36';
import { answerOf, at, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
/** The most (or, with `least`, the least) from filling three needs with hours, over every order. */
function fill(q: McqQuestion, hours: number, worth: (c: number) => number, per: string, need: string, least = false): number {
  const all = ORDERS.map((o) => {
    let left = hours;
    return o.reduce((s, c) => {
      const u = Math.min(at(q, need, c), left / at(q, per, c));
      left -= u * at(q, per, c);
      return s + u * worth(c);
    }, 0);
  });
  return least ? Math.min(...all) : Math.max(...all);
}
const M = 'Machine hours per unit';
const K = 'Material per unit (kg)';
/** Every whole plan of X, with as much Y as both limits allow (in steps that hold the corner plans). */
function search(q: McqQuestion, H: number, kg: number, worth: (x: number, y: number) => number): number {
  let most = 0;
  for (let x = 0; x <= Math.min(H / at(q, M), kg / at(q, K)); x += 1) {
    const y = Math.min((H - x * at(q, M)) / at(q, M, 2), (kg - x * at(q, K)) / at(q, K, 2));
    most = Math.max(most, worth(x, y));
  }
  return most;
}

describe('C36 limiting factors: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C36.most-units-under-three-limits': (q) => {
        const t = q.prompt.text;
        const [, h, kg] = /takes (\d+) machine hours and (\d+) kg/.exec(t) as unknown as [string, string, string];
        const [, H, W] = /have ([\d,]+) machine hours and ([\d,]+) kg/.exec(t) as unknown as [string, string, string];
        return Math.min(n(H) / Number(h), n(W) / Number(kg), cap(q, /at most ([\d,]+)/));
      },
      'C36.resource-that-falls-short': (q) => {
        const short = ['Machine hours', 'Skilled labour hours', 'Material (kg)'].filter((r) => at(q, r, 3) < at(q, r, 1) * at(q, 'Demand (units)', 1) + at(q, r, 2) * at(q, 'Demand (units)', 2));
        expect(short.length).toBeLessThanOrEqual(1);
        return short[0] ?? 'None of them; all the demand can be met';
      },
      'C36.best-product-under-each-limit': (q) => {
        const lead = (r: string) => 'ABC'[[1, 2, 3].reduce((b, c) => (at(q, 'Contribution', c) * at(q, r, b) > at(q, 'Contribution', b) * at(q, r, c) ? c : b), 1) - 1];
        const [m, l] = [lead('Material (kg)'), lead('Labour hours')];
        return m === l ? `${m} under both limits` : `${m} for material, ${l} for labour`;
      },
      'C36.cost-of-a-promise': (q) => {
        const [cloth, curtain] = rs(q) as [number, number];
        const units = cap(q, /promised ([\d,]+)/);
        const lost = (units * cap(q, /and takes (\d+) hours/)) / cap(q, /each and take (\d+) hours/);
        return lost * cloth - units * curtain;
      },
      'C36.best-plan-with-fixed-costs-of-each-product': (q) => {
        const hours = cap(q, /has ([\d,]+) machine/);
        const v = (l: string, c: number) => at(q, l, c);
        let most = 0;
        for (let a = 0; a <= v('Most that can be sold (units)', 1); a += 1) {
          const left = hours - a * v(M, 1);
          if (left < 0) break;
          const b = Math.min(v('Most that can be sold (units)', 2), Math.floor(left / v(M, 2)));
          for (const y of [0, b]) most = Math.max(most, a * v('Contribution per unit', 1) + y * v('Contribution per unit', 2) - (a > 0 ? v('Fixed cost of the product', 1) : 0) - (y > 0 ? v('Fixed cost of the product', 2) : 0));
        }
        return most;
      },
      'C36.gain-from-hours-at-a-premium': (q) => {
        const [each, premium] = rs(q) as [number, number];
        const h = cap(q, /takes (\d+) hours/);
        return (cap(q, /hire ([\d,]+)/) / h) * (each - h * premium);
      },
      'C36.most-to-pay-for-an-hour': (q) => {
        const row = q.prompt.tables![0]!.rows.find((r) => r[0]!.startsWith('Skilled'))!;
        const [hours, wage] = [Number(/(\d+) hours/.exec(row[0]!)![1]), n(/₹ ([\d,]+)/.exec(row[0]!)![1]!)];
        expect(hours * wage).toBe(n(row[1]!));
        return wage + (at(q, 'Selling price') - at(q, 'Material') - n(row[1]!) - at(q, 'Other variable cost')) / hours;
      },
      'C36.extra-hours-that-reach-the-next-product': (q) => {
        const [now, more] = [cap(q, /has ([\d,]+) machine/), cap(q, /get ([\d,]+) more/)];
        const worth = (h: number) => fill(q, h, (c) => at(q, 'Contribution per unit', c), M, 'Demand for the month (units)');
        return worth(now + more) - worth(now);
      },
      'C36.saving-per-hour-from-making': (q) => (at(q, 'Price outside, before freight') - at(q, 'Material') - at(q, 'Variable wages') + (rs(q)[0] as number)) / cap(q, /takes (\d+) machine/),
      'C36.part-to-buy-in-first': (q) => {
        const rate = [1, 2, 3, 4].map((c) => (at(q, 'Price outside', c) - at(q, 'Variable cost of making', c)) / at(q, 'Machine hours to make', c));
        return `Part ${'ABCD'[rate.indexOf(Math.min(...rate))]}`;
      },
      'C36.least-extra-cost-of-buying-in': (q) => {
        const need = [1, 2, 3].reduce((s, c) => s + at(q, 'Parts needed', c) * at(q, 'Machine hours to make', c), 0);
        return fill(q, need - cap(q, /has ([\d,]+) machine/), (c) => at(q, 'Price outside', c) - at(q, 'Variable cost of making', c), 'Machine hours to make', 'Parts needed', true);
      },
      'C36.plan-within-both-limits': (q) => {
        const [H, kg] = [cap(q, /has ([\d,]+) machine/), cap(q, /and ([\d,]+) kg/)];
        const fits = q.options.map((o) => o.text).filter((t) => {
          const [, x, y] = /^([\d,]+) of X and ([\d,]+) of Y$/.exec(t)!.map((s) => n(s)) as [number, number, number];
          return x * at(q, M) + y * at(q, M, 2) <= H && x * at(q, K) + y * at(q, K, 2) <= kg;
        });
        expect(fits).toHaveLength(1);
        return fits[0]!;
      },
      'C36.units-where-both-limits-meet': (q) => {
        const [H, kg] = [cap(q, /all ([\d,]+) machine/), cap(q, /all ([\d,]+) kg/)];
        for (let x = 1; x <= H / at(q, M); x += 1) if (Math.abs((H - x * at(q, M)) / at(q, M, 2) - (kg - x * at(q, K)) / at(q, K, 2)) < 1e-9) return x;
        return NaN;
      },
      'C36.most-contribution-under-two-limits': (q) => search(q, cap(q, /has ([\d,]+) machine/), cap(q, /and ([\d,]+) kg/), (x, y) => x * at(q, 'Contribution per unit') + y * at(q, 'Contribution per unit', 2)),
      'C36.new-product-in-scarce-hours': (q) => {
        const [tray, price, cost, fixed = 0] = rs(q) as [number, number, number, number?];
        const units = cap(q, /making ([\d,]+) lunch/);
        const trays = (units * cap(q, /and take (\d+) hours/)) / cap(q, /and takes (\d+) hours/);
        const x = units * price - units * cost - trays * tray - fixed;
        return `Profit ${x > 0 ? 'rises' : 'falls'} by ${inr(x)}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('every kind of result comes up, and none too often', () => {
    const share = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter((q) => re.test(answerOf(q))).length;
    for (const [id, re, lo, hi] of [
      ['C36.new-product-in-scarce-hours', /rises/, 50, 150],
      ['C36.resource-that-falls-short', /^None/, 15, 70],
      ['C36.resource-that-falls-short', /^Machine/, 30, 90],
      ['C36.best-product-under-each-limit', /both/, 15, 90],
    ] as const) {
      const k = share(id, re);
      expect(k, `${id} ${re}`).toBeGreaterThanOrEqual(lo);
      expect(k, `${id} ${re}`).toBeLessThanOrEqual(hi);
    }
    const why = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, id, i + 1)).filter((q) => re.test(q.explanation)).length;
    expect(why('C36.most-contribution-under-two-limits', /^One product/)).toBeGreaterThan(30);
    expect(why('C36.most-contribution-under-two-limits', /^One product/)).toBeLessThan(120);
    expect(why('C36.best-plan-with-fixed-costs-of-each-product', /^Making both/)).toBeGreaterThan(40);
    expect(why('C36.best-plan-with-fixed-costs-of-each-product', /^Making both/)).toBeLessThan(160);
  });

  it('a plan to buy parts says how many are needed', () => {
    const texts = Array.from({ length: 100 }, (_, i) => build<McqQuestion>(templates, 'C36.advice-on-a-shortage', i + 1).prompt.text).filter((t) => t.includes('Part K'));
    expect(texts.length).toBeGreaterThan(0);
    for (const t of texts) expect(t).toContain('needs 200 of each');
  });
});
