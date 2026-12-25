import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F18.pack';
import { templates } from '@/generators/F/F18';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const say = (x: number) => `${x > 0 ? 'Accept' : 'Reject'}, as NPV is ${x < 0 ? '−' : ''}₹ ${Math.abs(x).toLocaleString('en-IN')}`;

describe('F18 capital budgeting, process and cash flows: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F18.outlay-at-the-start': (q) => q.prompt.tables![0]!.rows.slice(0, 4).reduce((s, r) => s + n(r[1]), 0),
      'F18.yearly-cash-after-tax': (q) => {
        const [sales, costs, dep] = rs(q) as [number, number, number];
        const t = pc(q)[0]! / 100;
        return (sales - costs - dep) * (1 - t) + dep;
      },
      'F18.sale-after-tax': (q) => {
        const [price, book] = rs(q) as [number, number];
        return price - (price - book) * (pc(q)[0]! / 100);
      },
      'F18.outlay-for-a-replacement': (q) => {
        const [price, fixing, sale, , wc] = rs(q) as [number, number, number, number, number];
        return price + fixing - sale - wc;
      },
      'F18.outlay-when-tax-sees-one-machine': (q) => {
        const [cost, sale, price, wc] = rs(q) as [number, number, number, number];
        const [used, life] = [cap(q, /machine (\d) years ago/), cap(q, /over (\d+) years/)];
        const book = (cost * (life - used)) / life;
        return price + wc - sale + ((sale - book) * pc(q)[0]!) / 100;
      },
      'F18.cash-from-net-profit': (q) => {
        const [net, dep, interest] = rs(q) as [number, number, number];
        return net + dep + interest * (1 - pc(q)[0]! / 100);
      },
      'F18.tax-saved-in-todays-money': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        const [t, k] = pc(q) as [number, number];
        const years = cap(q, /over (\d) years/);
        const a = cap(q, /years is (\d\.\d{3})/);
        expect(Math.abs((1 - (1 + k / 100) ** -years) / (k / 100) - a)).toBeLessThan(0.0006);
        return ((cost - scrap) / years) * (t / 100) * a;
      },
      'F18.cash-of-the-last-day': (q) => {
        const [cost, wc, price] = rs(q) as [number, number, number];
        const [life, used] = [cap(q, /over (\d+) years/), cap(q, /end of year (\d)/)];
        const book = cost - (cost / life) * used;
        return price - ((price - book) * pc(q)[0]!) / 100 + wc;
      },
      'F18.cost-of-working-capital': (q) => {
        const [start, more] = rs(q) as [number, number];
        const f = [...q.prompt.text.matchAll(/(0\.\d{3}) for year/g)].map((m) => Number(m[1]));
        const last = cap(q, /end of year (\d)\. At/);
        expect(f[2]! * (1 + pc(q)[0]! / 100) ** last).toBeCloseTo(1, 2);
        return start + more * f[0]! - (start + more) * f[2]!;
      },
      'F18.tax-saved-on-falling-value': (q) => {
        const [d, t] = pc(q) as [number, number];
        return rs(q)[0]! * (1 - d / 100) ** (cap(q, /in year (\d)/) - 1) * (d / 100) * (t / 100);
      },
      'F18.depreciation-on-a-block': (q) => {
        const [open, sale, bought] = rs(q) as [number, number, number];
        expect(cap(q, /for (\d+) days/)).toBeLessThan(180);
        return ((open - sale) * pc(q)[0]!) / 100 + (bought * pc(q)[0]!) / 200;
      },
      'F18.yearly-cash-with-side-effects': (q) => {
        const [each, lostEach, rent, , dep] = rs(q) as [number, number, number, number, number];
        const t = pc(q)[0]! / 100;
        const cash = cap(q, /sell ([\d,]+) cases/) * each - cap(q, /sales of ([\d,]+) cases/) * lostEach - rent;
        return cash - (cash - dep) * t;
      },
      'F18.sale-that-empties-the-block': (q) => {
        const [cost, price] = rs(q) as [number, number];
        const [d, t] = pc(q) as [number, number];
        const book = cost * (1 - d / 100) ** 2;
        return price - (price - book) * (t / 100);
      },
      'F18.extra-cash-of-a-replacement': (q) => {
        const [price, sale, was, now] = rs(q) as [number, number, number, number];
        const [d, t] = pc(q) as [number, number];
        // The company as a whole: taxes in year 2 with the growth of the block and without it.
        const extra = ((price - sale) * (100 - d) * d) / 10_000;
        return was - now - ((was - now - extra) * t) / 100;
      },
      'F18.npv-of-a-whole-project': (q) => {
        const [cost, wc, cash, scrap] = rs(q) as [number, number, number, number];
        const t = cap(q, /tax rate is (\d+)%/) / 100;
        const years = cap(q, /For (\d) years/);
        const dep = (cost - scrap) / years;
        const flow = cash - (cash - dep) * t;
        return say(Math.round(flow * cap(q, /years is (\d\.\d{3})/) + (scrap + wc) * cap(q, /alone is (\d\.\d{3})/) - cost - wc));
      },
    },
  });
  financeChecks(templates, pack);

  it('a question that allows the charge of the last year does not say that the block ends in that year', () => {
    // The Income-tax Act gives no depreciation for a year at the end of which the block is empty.
    for (let seed = 1; seed <= 100; seed++) {
      const said = build<McqQuestion>(templates, 'F18.cash-of-the-last-day', seed).conventions!.join(' ');
      expect(said).toContain('allows the charge for the year of the sale');
      expect(said).not.toContain('only asset in its block');
    }
  });

  it('after a sale at a loss, no wrong option speaks of tax that was added', () => {
    let losses = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F18.sale-after-tax', seed);
      const [price, book] = rs(q) as [number, number];
      if (price > book) continue;
      losses += 1;
      expect(JSON.stringify(q)).not.toMatch(/Added the tax|Most of the price/);
    }
    expect(losses).toBeGreaterThan(50);
  });
});
