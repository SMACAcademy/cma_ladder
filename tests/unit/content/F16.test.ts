import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F16.pack';
import { templates } from '@/generators/F/F16';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';
import type { McqQuestion } from '@/content/types';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** What lenders and holders get for each ₹ 100: the yearly sum and the last one, against what was received, by the short formula. */
const short = (yearly: number, back: number, got: number, years: number) => ((yearly * years + back - got) / years) * (200 / (back + got));

describe('F16 cost of each source: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F16.debt-with-no-repayment-date': (q) => {
        const [c, gap, tax] = pc(q) as [number, number, number];
        const got = 100 * (1 + (/at a premium/.test(q.prompt.text) ? gap : -gap) / 100) - rs(q)[1]!;
        return ((c - (c * tax) / 100) / got) * 100;
      },
      'F16.old-debentures-at-todays-price': (q) => {
        const [, , market] = rs(q) as [number, number, number];
        const [c, tax] = pc(q) as [number, number];
        return (c - (c * tax) / 100) / (market / 100);
      },
      'F16.redeemable-debt-by-the-short-formula': (q) => {
        const t = q.prompt.text;
        const [c, tax] = pc(q) as [number, number];
        const issued = /of ₹ 100 at par/.test(t) ? 100 : cap(q, /of ₹ 100 at ₹ (\d+)/);
        const back = /repaid at par/.test(t) ? 100 : cap(q, /repaid at ₹ (\d+)/);
        return short(c - (c * tax) / 100, back, issued - cap(q, /issue costs ₹ (\d+)/), cap(q, /after (\d+) years/));
      },
      'F16.redeemable-debt-with-the-gap-allowed-for-tax': (q) => {
        const [c, d, k, p, tax] = pc(q) as [number, number, number, number, number];
        return short(c, 100 + p, 100 - d - k, cap(q, /after (\d+) years/)) * (1 - tax / 100);
      },
      'F16.convertible-debentures': (q) => {
        const [c, g, tax] = pc(q) as [number, number, number];
        const years = cap(q, /After (\d) years/);
        const factor = cap(q, /becomes ₹ ([\d.]+)/);
        expect(Math.abs((1 + g / 100) ** years - factor)).toBeLessThan(0.0006);
        const shares = cap(q, /or (\d+) equity/) * cap(q, /now ₹ (\d+)/) * factor;
        expect(shares).toBeGreaterThan(105);
        return short(c - (c * tax) / 100, shares, cap(q, /gets ₹ (\d+)/), years);
      },
      'F16.cost-of-debt-by-yield': (q) => {
        const [c, tax, low, high] = pc(q) as [number, number, number, number];
        const years = cap(q, /year for (\d+) years/);
        // The printed factors belong to the rates.
        for (const [i, r] of [low, high].entries()) {
          expect(Math.abs(n(rows(q)[1]![i + 1]) * (1 + r / 100) ** years - 1)).toBeLessThan(0.002);
          expect(Math.abs((1 - n(rows(q)[1]![i + 1])) / (r / 100) - n(rows(q)[0]![i + 1]))).toBeLessThan(0.012);
        }
        const pv = (i: number) => (c * (1 - tax / 100)) * n(rows(q)[0]![i]) + cap(q, /repays ₹ (\d+)/) * n(rows(q)[1]![i]);
        const got = cap(q, /gets ₹ (\d+)/);
        expect(pv(1)).toBeGreaterThan(got);
        expect(pv(2)).toBeLessThan(got);
        return high - ((got - pv(2)) / (pv(1) - pv(2))) * (high - low);
      },
      'F16.price-of-a-bond-repaid-in-parts': (q) => {
        const f = rows(q).map((r) => Number(r[1]));
        const [c] = pc(q) as [number];
        const face = rs(q)[0]!;
        expect(f.length).toBe({ third: 3, fourth: 4, fifth: 5 }[/One (\w+) of/.exec(q.prompt.text)![1]!]);
        return f.reduce((s, x, i) => s + x * (face / f.length) * (1 + ((f.length - i) * c) / 100), 0);
      },
      'F16.preference-capital-kept-up-for-ever': (q) => {
        const t = q.prompt.text;
        const price = /₹ 100 at par/.test(t) ? 100 : 100 + cap(q, /premium of ₹ (\d+)/);
        return (pc(q)[0]! * 100) / (price - cap(q, /issue costs ₹ (\d+)/));
      },
      'F16.redeemable-preference-shares': (q) => {
        const [, price, costs, back] = rs(q) as [number, number, number, number];
        return short(pc(q)[0]!, back, price - costs / cap(q, /issues ([\d,]+)/), cap(q, /after (\d+) years/));
      },
      'F16.equity-by-dividend-and-growth': (q) => {
        const [last, price] = rs(q) as [number, number];
        const g = pc(q)[0]! / 100;
        // The rate at which the price today equals next year's dividend and next year's price.
        return ((last * (1 + g) + price * (1 + g)) / price - 1) * 100;
      },
      'F16.equity-by-earnings': (q) => ((rs(q)[0]! - at(q, 'Preference dividend')) / (at(q, 'Equity shares') * at(q, 'Market price per share'))) * 100,
      'F16.new-shares-with-growth-from-the-past': (q) => {
        const [first, now, price, cost] = rs(q) as [number, number, number, number];
        const years = cap(q, /share (\d) years/);
        const g = [5, 6, 8, 10, 12].find((x) => Math.abs(first * (1 + x / 100) ** years - now) < 0.006)!;
        return (Math.round((Math.round(now * 100) * (100 + g)) / 100) / 100 / (price - cost)) * 100 + g;
      },
      'F16.equity-by-capm': (q) => {
        const [free, market] = pc(q) as [number, number];
        return market + (cap(q, /Ltd is ([\d.]+)\. /) - 1) * (market - free);
      },
      'F16.capm-with-the-market-return-to-find': (q) => {
        const [start, end, div] = [cap(q, /stands at ([\d,]+)/), cap(q, /to stand at ([\d,]+)/), cap(q, /worth ([\d,]+)/)];
        const beta = cap(q, /beta of ([\d.]+)\. /);
        return pc(q)[0]! * (1 - beta) + (beta * 100 * (end + div - start)) / start;
      },
      'F16.retained-earnings-after-tax-and-brokerage': (q) => {
        const [price, next] = rs(q) as [number, number];
        const [g, tax, brokerage] = pc(q) as [number, number, number];
        // ₹ 100 paid out: tax, then brokerage, then a year's return.
        const kept = 100 - tax;
        return (kept - (kept * brokerage) / 100) * ((next / price) + g / 100);
      },
    },
  });
  financeChecks(templates, pack);

  it('a level dividend is never described so that earnings ÷ price would give the same cost', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F16.approach-that-fits-the-facts', seed);
      expect(q.prompt.text, `seed ${seed}`).not.toMatch(/pays out all it earns/);
    }
  });
});
