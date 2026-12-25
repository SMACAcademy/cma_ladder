import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V04';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { add, factors, inr, r1, rows, verdict } from './V04.kit';

const annuityAt = (q: McqQuestion, rate: number) => {
  const f = n(rows(q).find((r) => r[0] === `${rate}%`)![1]);
  const years = cap(q, /(?:over|for) (\d) years/);
  expect(f).toBeCloseTo(add(Array.from({ length: years }, (_, i) => (1 + rate / 100) ** -(i + 1))), 2);
  return f;
};
const money = (real: number, infl: number) => r1(real + infl + (real * infl) / 100);

describe('V04 inflation in capital budgeting: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V04.money-rate-for-a-wanted-gain': (q) => money(pc(q)[0]!, pc(q)[1]!),
      'V04.inflation-between-two-rates': (q) => {
        const x = n(answerOf(q));
        const [real, m] = pc(q) as [number, number];
        expect(Math.abs(money(real, x) - m)).toBeLessThan(0.01);
        return ((m - real) / (100 + real)) * 100;
      },
      'V04.npv-of-flows-at-todays-prices': (q) => {
        const [infl, m] = pc(q) as [number, number];
        const real = r1((100 * (m - infl)) / (100 + infl));
        const f = factors(q, real);
        const npv = Math.round(add(rows(q).map((r, i) => n(r[1]) * f[i]!))) - rs(q)[0]!;
        // The other route agrees, apart from the rounding of the factors.
        const other = add(rows(q).map((r, i) => n(r[1]) * ((1 + infl / 100) / (1 + m / 100)) ** (i + 1))) - rs(q)[0]!;
        expect(Math.abs(other - npv)).toBeLessThan(1100);
        return verdict(npv);
      },
      'V04.receipts-of-a-later-year': (q) => {
        const years = cap(q, /in year (\d)/);
        let x = rs(q)[0]!;
        for (let i = 0; i < years; i++) x *= (1 + pc(q)[0]! / 100) * (1 + pc(q)[1]! / 100);
        return Math.round(x);
      },
      'V04.cash-of-a-year-with-a-rise-for-each-line': (q) => {
        const years = cap(q, /of year (\d)/);
        const v = rows(q).map((r) => {
          let x = n(r[1]);
          for (let i = 0; i < years; i++) x += (x * n(r[2])) / 100;
          return Math.round(r1(x));
        });
        return 2 * v[0]! - add(v);
      },
      'V04.value-today-of-a-cost-that-rises': (q) => {
        const [g, , m] = pc(q) as [number, number, number];
        let x = rs(q)[0]!;
        return Math.round(add(factors(q, m).map((f) => { x += (x * g) / 100; return Math.round(r1(x)) * f; })));
      },
      'V04.buying-power-when-inflation-changes': (q) => {
        const x = n(answerOf(q));
        expect(Math.abs(pc(q).reduce((a, r) => a * (1 + r / 100), x) - rs(q)[0]!)).toBeLessThan(1);
        return x;
      },
      'V04.tax-saved-by-depreciation-that-stays-put': (q) => {
        const [tax, real, infl] = pc(q) as [number, number, number];
        return Math.round(r1((rs(q)[0]! * tax * annuityAt(q, money(real, infl))) / (100 * cap(q, /over (\d) years/))));
      },
      'V04.what-inflation-takes-from-the-tax-saving': (q) => {
        const [tax, real, infl] = pc(q) as [number, number, number];
        const saved = (rs(q)[0]! * tax) / 100;
        return Math.round(r1(saved * annuityAt(q, real) - saved * annuityAt(q, money(real, infl))));
      },
      'V04.working-capital-added-in-a-year': (q) => {
        const [g, p, share] = pc(q) as [number, number, number];
        const year = cap(q, /\*\*end of year (\d)/);
        // The rise of the need is a share of what is in place.
        const up = (1 + g / 100) * (1 + p / 100);
        return Math.round(r1(((rs(q)[0]! * share) / 100) * up ** (year - 1) * (up - 1)));
      },
      'V04.cost-of-working-capital-that-grows': (q) => {
        const [p, m] = pc(q) as [number, number];
        const f = factors(q, m);
        const need = [0, 1, 2].map((k) => Math.round(r1(rs(q)[0]! * (1 + p / 100) ** k)));
        return Math.round(r1(need[0]! + (need[1]! - need[0]!) * f[0]! + (need[2]! - need[1]!) * f[1]! - need[2]! * f[2]!));
      },
      'V04.npv-with-a-rise-for-each-line': (q) => {
        const [outlay, sales, costs] = rs(q) as [number, number, number];
        const [a, b, tax, m] = pc(q) as [number, number, number, number];
        const flows = factors(q, m).map((f, i) => {
          const cash = Math.round(r1(sales * (1 + a / 100) ** (i + 1) - costs * (1 + b / 100) ** (i + 1)));
          return Math.round(r1(cash - ((cash - outlay / 3) * tax) / 100)) * f;
        });
        return verdict(Math.round(r1(add(flows))) - outlay);
      },
      'V04.npv-put-right': (q) => {
        const [x, outlay] = rs(q) as [number, number];
        const said = q.prompt.text.includes('value of −') ? -x : x;
        const [infl, m] = pc(q) as [number, number];
        const [fr, fm] = [factors(q, r1((100 * (m - infl)) / (100 + infl))), factors(q, m)];
        const yearly = Math.round((said + outlay) / r1(add(fm)) / 1000) * 1000;
        return inr(Math.round(r1(yearly * add(fr))) - outlay);
      },
      'V04.fixed-price-that-covers-rising-costs': (q) => {
        const price = n(answerOf(q));
        const units = cap(q, /for ([\d,]+) cartons/);
        const [outlay, cost] = rs(q) as [number, number];
        const f = factors(q, pc(q)[1]!);
        // At this price the contract neither adds nor takes away.
        const npv = (p: number) => add(f.map((x, i) => x * units * (p - cost * (1 + pc(q)[0]! / 100) ** (i + 1)))) - outlay;
        expect(Math.abs(npv(price))).toBeLessThan(0.0051 * units * add(f));
        return price;
      },
      'V04.start-now-or-wait-a-year': (q) => {
        const [outlay, worth] = rs(q) as [number, number];
        const po = q.prompt.text.includes('the same as today') ? 0 : cap(q, /then be (\d+)% higher/);
        const later = Math.round(r1((worth * (1 + cap(q, /worth (\d+)% more/) / 100) - outlay * (1 + po / 100)) * cap(q, /one year is ([\d.]+\d)/)));
        const d = worth - outlay - later;
        return `${d > 0 ? 'Start now' : 'Wait a year'}: it adds ${inr(Math.abs(d))} more`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both verdicts come up', () => {
    for (const id of ['V04.npv-of-flows-at-todays-prices', 'V04.npv-with-a-rise-for-each-line', 'V04.start-now-or-wait-a-year', 'V04.npv-put-right']) {
      const all = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
      const first = all.filter((a) => /^(Accept|Start|₹)/.test(a)).length;
      expect(first, id).toBeGreaterThan(20);
      expect(first, id).toBeLessThan(85);
    }
  });
});
