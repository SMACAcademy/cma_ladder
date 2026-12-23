import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C28.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C28';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
/** April, May and June (or more), from a table with one amount for each month. */
const months = (q: McqQuestion) => rowsOf(q).map((r) => n(r[1])) as [number, number, number];
const share = (q: McqQuestion) => pc(q).map((x) => x / 100);

describe('C28 functional budgets and the cash budget: templates', () => {
  templateSuite(templates, {
    atLeast: 29,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C28.sales-budget-in-rupees': (q) => {
        const [old = NaN, rise = NaN] = rs(q);
        // This year's turnover, then what the extra units bring at the old price, then the rise on all units.
        const extra = rowsOf(q).reduce((s, r) => s + (n(r[1]) * n(r[2])) / 100, 0);
        const units = rowsOf(q).reduce((s, r) => s + n(r[1]), 0);
        return units * old + extra * old + (units + extra) * rise;
      },
      'C28.units-for-a-turnover-target': (q) => (cap(q, /sold ([\d,]+)/) * (1 + (share(q)[1] ?? NaN))) / (1 - (share(q)[0] ?? NaN)),
      'C28.units-to-make-in-a-month': (q) => {
        const [, may, june] = months(q);
        const s = share(q)[0] ?? NaN;
        return may * (1 - s) + june * s; // the part of May not made before, and the part of June made ahead
      },
      'C28.units-to-start-with-rejects': (q) => {
        const good = cap(q, /sell ([\d,]+)/) - cap(q, /will be ([\d,]+)/) + cap(q, /should be ([\d,]+)/);
        return (good / (100 - (pc(q)[0] ?? NaN))) * 100;
      },
      'C28.material-to-issue-with-waste': (q) => (cap(q, /will make ([\d,]+)/) * cap(q, /holds (\d+) kg/) * 100) / (100 - (pc(q)[0] ?? NaN)),
      'C28.purchases-for-two-products': (q) => {
        const cost = rowsOf(q).reduce((s, r) => s + n(r[1]) * n(r[2]) * (rs(q)[0] ?? NaN), 0);
        return cost + (cap(q, /to hold ([\d,]+)/) - cap(q, /holds ([\d,]+)/)) * (rs(q)[0] ?? NaN);
      },
      'C28.material-to-order-with-goods-on-the-way': (q) => {
        const each = cap(q, /needs (\d+) kg/);
        const [f, s, o] = rowsOf(q).map((r) => [n(r[1]), n(r[2])]) as [number, number][];
        const need = cap(q, /sell ([\d,]+)/) * each + (f as number[])[1]! * each + s![1] + o![1];
        return need - (f as number[])[0]! * each - s![0] - o![0];
      },
      'C28.workers-needed': (q) => {
        const [efficiency = NaN, away = NaN] = share(q);
        const unitsOfOne = (cap(q, /has (\d+) working/) * 8 * (1 - away) * efficiency) / cap(q, /is (\d+) hours each/);
        return cap(q, /make ([\d,]+)/) / unitsOfOne;
      },
      'C28.machines-needed': (q) => {
        const [x, y] = rowsOf(q).map((r) => [n(r[1]), n(r[2])]) as [[number, number], [number, number]];
        const stock = cap(q, /to ([\d,]+) units, and/) - cap(q, /from ([\d,]+)/);
        const each = cap(q, /run ([\d,]+) hours/) * (1 - (share(q)[0] ?? NaN));
        let machines = 0;
        for (let left = (x[0] + stock) * x[1] + y[0] * y[1]; left > 1e-6; left -= each) machines++;
        return machines;
      },
      'C28.production-cost-budget': (q) => {
        const v = rowsOf(q).map((r) => n(r[1])) as [number, number, number, number, number];
        const rise = cap(q, / to ([\d,]+) units\./) - cap(q, /from ([\d,]+)/);
        const each = v[0] + v[1] + v[2];
        return cap(q, /sell ([\d,]+)/) * each + rise * each + v[3]; // the carriage in v[4] stays out
      },
      'C28.cash-from-planned-profit': (q) => {
        const [profit = NaN, depreciation = NaN, machine = NaN, open = NaN] = rs(q);
        // Through receipts and payments: with sales of 10,00,000 and purchases equal to use, the money in and out.
        const [d, s, c] = rowsOf(q).map((r) => n(r[2]) - n(r[1])) as [number, number, number];
        const [sales, costs] = [1_000_000, 1_000_000 - profit - depreciation];
        return open + (sales - d) - (costs + s - c) - machine;
      },
      'C28.earlier-sales-from-unpaid-debts': (q) => {
        const [all = NaN, old = NaN] = rs(q);
        const [now = NaN, next = NaN, last = NaN] = share(q);
        return (all - old) / (next + last + (1 - now - next - last));
      },
      'C28.selling-cost-budget': (q) => {
        const [sales = NaN, agents = NaN] = rs(q);
        const v = rowsOf(q).map((r) => n(r[1]));
        return v[0]! + v[1]! + ((sales - agents) * v[2]!) / 100 + (agents * v[3]!) / 100 + (sales * v[4]!) / 100;
      },
      'C28.debtors-in-the-budgeted-balance-sheet': (q) => {
        // All sales, less every rupee collected by 30 June.
        const [cash = NaN, next = NaN] = share(q);
        const [a, b, c] = months(q);
        return a + b + c - cash * (a + b + c) - (1 - cash) * (a + b * next);
      },
      'C28.overheads-paid-in-a-month': (q) => {
        const [, may, june] = months(q);
        const [d = NaN, late = NaN] = [rs(q)[0], share(q)[0]];
        return june - d - late * (june - d) + late * (may - d);
      },
      'C28.payments-to-suppliers': (q) => {
        const [, may, june] = months(q);
        return june * (share(q)[0] ?? NaN) + may * (1 - (share(q)[0] ?? NaN));
      },
      'C28.receipts-from-customers': (q) => {
        const [cash = NaN, next = NaN] = share(q);
        const [a, b, c] = months(q);
        return c * cash + b * (1 - cash) * next + a * (1 - cash) * (1 - next);
      },
      'C28.wages-paid-in-a-month': (q) => {
        const late = { quarter: 0.25, eighth: 0.125, Half: 0.5, fifth: 0.2 }[/quarter|eighth|Half|fifth/.exec(q.prompt.text)?.[0] ?? ''] ?? NaN;
        const [, may, june] = months(q);
        return (june * (1 - late) + may * late) * (rs(q)[0] ?? NaN);
      },
      'C28.receipts-after-discount-and-bad-debts': (q) => {
        const [now = NaN, off = NaN, next = NaN, last = NaN, bad = NaN] = share(q);
        expect(now + next + last + bad).toBeCloseTo(1, 9);
        const [a, b, c] = months(q);
        return c * now * (1 - off) + b * next + a * last;
      },
      'C28.closing-cash-of-a-month': (q) => {
        const [d = NaN, m = NaN] = rs(q);
        return at(q, 'Cash balance on 1 June') + at(q, 'Receipts from customers') - at(q, 'Payments to suppliers') - at(q, 'Wages paid') - (at(q, 'Overheads for June') - d) - m * (share(q)[0] ?? NaN);
      },
      'C28.overdraft-to-arrange': (q) => {
        const [least = NaN, open = NaN] = rs(q);
        const [income, spent] = rowsOf(q).map((r) => r.slice(1).map((c) => n(c))) as [number[], number[]];
        const ends = [1, 2, 3].map((k) => open + income.slice(0, k).reduce((a, b) => a + b, 0) - spent.slice(0, k).reduce((a, b) => a + b, 0));
        return least - Math.min(...ends);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('sales worked back from debtors: every option is a round figure, so none stands out', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const q = build<McqQuestion>(templates, 'C28.earlier-sales-from-unpaid-debts', seed);
      for (const o of q.options) expect(n(o.text) % 1000, `${seed}: ${o.text}`).toBe(0);
    }
  });

  it('cash from a planned profit, by hand', () => {
    const q = build<McqQuestion>(templates, 'C28.cash-from-planned-profit', 1);
    expect(q.prompt.text).toMatch(/profit of ₹ 1,91,000 .* depreciation of ₹ 35,000\..* ₹ 1,04,000 in cash.* ₹ 64,000 now/);
    // 64 + 191 + 35 = 290; debtors up 21, stock down 16, creditors down 22, machine 104: 290 - 21 + 16 - 22 - 104 = 159.
    expect(answerOf(q)).toBe('₹ 1,59,000');
  });

  it('items of the cash budget are keyed by whether, which way and when money moves', () => {
    const rules: [RegExp, string][] = [
      [/^Depreciation|^A provision|^Goodwill|^Bonus shares/, 'No, because no cash moves at all'],
      [/^Goods bought in June|^Rent for July|^Credit sales of June/, 'No, because the cash moves in another period'],
      [/^Goods sold on credit in March|^An old van|^Money from an issue/, 'Yes, as a receipt'],
      [/^Wages of March|^A new oven|^Income tax|^A bank loan/, 'Yes, as a payment'],
    ];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 250; seed++) {
      const q = build<McqQuestion>(templates, 'C28.does-it-belong-in-the-cash-budget', seed);
      expect(answerOf(q), q.prompt.text).toBe(rules.find(([re]) => re.test(q.prompt.text))?.[1]);
      seen.add(q.prompt.text);
    }
    expect(seen.size).toBe(14);
  });
});
