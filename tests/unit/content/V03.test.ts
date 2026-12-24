import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V03.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V03';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const table = (q: McqQuestion) => q.prompt.tables![0]!;
const col = (q: McqQuestion, i: number) => table(q).rows.map((r) => n(r[i]!));
/** Printed factors belong to the printed rate. */
function factors(q: McqQuestion): number[] {
  const i = table(q).head.findIndex((h) => h.startsWith('Factor'));
  const rate = Number(/(\d+)%/.exec(table(q).head[i]!)![1]);
  const f = table(q).rows.map((r) => Number(r[i]));
  f.forEach((x, y) => expect(x).toBeCloseTo((1 + rate / 100) ** -(y + 1), 3));
  return f;
}
/** The printed annuity factor belongs to rate and years. */
const annuity = (a: number, k: number, years: number) => expect(Math.abs(a - (1 - (1 + k / 100) ** -years) / (k / 100))).toBeLessThan(0.0011);
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('V03 unequal lives, replacement and abandonment: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V03.yearly-cost-after-tax': (q) => {
        const [price, run] = rs(q) as [number, number];
        const [t, k] = pc(q) as [number, number];
        const years = cap(q, /runs for (\d) years/);
        const a = cap(q, /years is (\d\.\d+)/);
        annuity(a, k, years);
        // Cash of a year, with the price as a loan paid back in equal sums.
        return round(price / a + run - (run + price / years) * (t / 100));
      },
      'V03.highest-price-when-tax-counts': (q) => {
        const price = n(answerOf(q));
        const [now, run] = rs(q) as [number, number];
        const [t, k] = pc(q) as [number, number];
        const years = cap(q, /last (\d) years/);
        const a = cap(q, /years is (\d\.\d+)/);
        annuity(a, k, years);
        // At this price the yearly cost is that of the present machine.
        expect(Math.abs(price / a + run * (1 - t / 100) - ((price / years) * t) / 100 - now)).toBeLessThan(1);
        return ((now - run * (1 - t / 100)) / (years / a - t / 100)) * years;
      },
      'V03.value-of-an-endless-chain': (q) => {
        const k = pc(q)[0]!;
        const years = cap(q, /runs for (\d) years/);
        const a = cap(q, /years is (\d\.\d+)/);
        annuity(a, k, years);
        return round(rs(q)[0]! / a / (k / 100));
      },
      'V03.one-machine-or-two-in-a-row': (q) => {
        const [g, k] = pc(q) as [number, number];
        const years = cap(q, /lasts (\d) years/);
        const f = cap(q, /% is (\d\.\d+)/);
        expect(f).toBeCloseTo((1 + k / 100) ** -years, 3);
        expect(cap(q, /for the next (\d) years/)).toBe(2 * years);
        const p = rs(q)[0]!;
        return round(p + round(p * (1 + g / 100) ** years) * f);
      },
      'V03.endless-chain-with-rising-prices': (q) => {
        const [g, k] = pc(q) as [number, number];
        const years = cap(q, /life of (\d) years/);
        // The chain today is one link and the same chain, dearer and later.
        const x = n(answerOf(q));
        const grown = ((1 + g / 100) / (1 + k / 100)) ** years;
        expect(Math.abs(x - (rs(q)[0]! + x * grown))).toBeLessThan(1);
        return round(rs(q)[0]! / (1 - grown));
      },
      'V03.once-or-again-and-again': (q) => {
        const v = col(q, 1);
        const each = q.prompt.text.includes('only one') ? v : v.map((x, i) => x / Number(table(q).rows[i]![2]));
        return `After ${table(q).rows[each.indexOf(Math.max(...each))]![0]}`;
      },
      'V03.yearly-cost-of-a-cycle': (q) => {
        const f = factors(q);
        const years = cap(q, /every (\d) years/);
        const [r, s] = [col(q, 1), col(q, 2)];
        const flows = r.slice(0, years).map((x, i) => (i === years - 1 ? x - s[i]! : x));
        return round((rs(q)[0]! + add(flows.map((x, i) => x * f[i]!))) / add(f.slice(0, years)));
      },
      'V03.what-a-bad-habit-costs': (q) => {
        const k = Number(/(\d+)%/.exec(table(q).head[2]!)![1]);
        const each = table(q).rows.map((r) => n(r[1]!) / Number(r[2]));
        const now = cap(q, /every (\d) years/);
        return round((each[now - 2]! - Math.min(...each)) / (k / 100));
      },
      'V03.next-year-of-the-old-machine-after-tax': (q) => {
        const [now, next, run] = rs(q) as [number, number, number];
        const [t, k] = pc(q) as [number, number];
        const keep = 1 - t / 100;
        return round(now * keep * (1 + k / 100) + run * keep - next * keep);
      },
      'V03.look-beyond-the-next-year': (q) => {
        const f = factors(q);
        const [now, fresh] = rs(q) as [number, number];
        const [r, s] = [col(q, 1), col(q, 2)];
        const plan = (years: number) => add(f.map((x, i) => x * (i < years ? r[i]! : fresh))) - (years === 0 ? now : s[years - 1]! * f[years - 1]!);
        const costs = [0, 1, 2, 3].map(plan);
        const best = costs.indexOf(Math.min(...costs));
        return ['Today', 'After 1 year', 'After 2 years', 'After 3 years'][best]!;
      },
      'V03.sell-today-or-run-one-more-year': (q) => {
        const [now, flow, next] = rs(q) as [number, number, number];
        const x = round((flow + next) / (1 + pc(q)[0]! / 100) - now);
        return x > 0 ? `Run on: this is worth ${inr(x)} more` : `Sell today: this is worth ${inr(x)} more`;
      },
      'V03.lowest-offer-to-accept': (q) => {
        const f = factors(q);
        const value = add(col(q, 1).map((x, i) => x * f[i]!));
        const price = n(answerOf(q));
        const t = cap(q, /taxed at (\d+)%/) / 100;
        expect(Math.abs(price * (1 - t) - value)).toBeLessThan(1);
        return round(value / (1 - t));
      },
      'V03.best-year-to-give-up': (q) => {
        const f = factors(q);
        const [x, s] = [col(q, 1), col(q, 2)];
        const npv = [1, 2, 3, 4].map((y) => add(x.slice(0, y).map((c, i) => c * f[i]!)) + s[y - 1]! * f[y - 1]!);
        return `At the end of year ${npv.indexOf(Math.max(...npv)) + 1}`;
      },
      'V03.what-leaving-in-time-is-worth': (q) => {
        const f = factors(q);
        const [x, s] = [col(q, 1), col(q, 2)];
        const gains = [0, 1, 2, 3].map((y) => s[y]! * f[y]! - add(x.slice(y + 1).map((c, i) => c * f[y + 1 + i]!)));
        return round(Math.max(...gains));
      },
      'V03.worth-of-the-right-to-sell': (q) => {
        const [g1, g2, p1, p2, price] = rs(q) as [number, number, number, number, number];
        const [win, k] = pc(q) as [number, number];
        const d = 1 + k / 100;
        const [good, poor] = [g1 / d + g2 / d ** 2, p1 / d + p2 / d ** 2];
        expect(good).toBeGreaterThan(price);
        expect(poor).toBeLessThan(price);
        return round(((1 - win / 100) * (price - poor)) / d);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('verdicts are spread over the choices', () => {
    const seen = (id: string) => {
      const all = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)).split(':')[0]!);
      return [...new Set(all)].map((x) => all.filter((y) => y === x).length / 200);
    };
    for (const [id, kinds] of [['V03.once-or-again-and-again', 4], ['V03.look-beyond-the-next-year', 3], ['V03.best-year-to-give-up', 3], ['V03.sell-today-or-run-one-more-year', 2]] as const) {
      const parts = seen(id);
      expect(parts.length, id).toBeGreaterThanOrEqual(kinds);
      expect(Math.max(...parts), id).toBeLessThan(0.72);
    }
  });
});
