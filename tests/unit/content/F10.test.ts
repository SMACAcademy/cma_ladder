import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F10.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F10';
import { answerOf, at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const labels = (q: Question) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] as string);
const inLabel = (q: Question, re: RegExp) => labels(q).find((l) => re.test(l)) as string;

describe('F10 ratios: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F10.quick-ratio-from-balances': (q) => {
        const owed = labels(q).slice(4).reduce((s, l) => s + at(q, l), 0) - (/lasting arrangement/.test(q.conventions.join()) ? at(q, 'Bank overdraft') : 0);
        return (at(q, 'Debtors') + at(q, 'Cash and bank')) / owed;
      },
      'F10.defensive-interval': (q) => {
        const paid = labels(q).filter((l) => /in cash/.test(l)).reduce((s, l) => s + at(q, l), 0);
        return (rs(q)[0]! + rs(q)[1]!) / (paid / 365);
      },
      'F10.one-deal-and-the-current-ratio': (q) => {
        const [ca, cl, a] = rs(q) as [number, number, number];
        const t = q.prompt.text;
        const [x, y] = /pays .* creditors by cheque|declared earlier/.test(t) ? [ca - a, cl - a]
          : /month’s credit|three months/.test(t) ? [ca + a, cl + a]
          : /collects|accepts bills/.test(t) ? [ca, cl]
          : /machine|four years/.test(t) ? [ca - a, cl]
          : /equity shares/.test(t) ? [ca + a, cl]
          : [ca, cl - a];
        const say = (d: number) => (Math.abs(d) < 1e-9 ? 'stays the same' : d > 0 ? 'rises' : 'falls');
        return `The current ratio ${say(x / y - ca / cl)}, and working capital ${say(x - y - (ca - cl))}`;
      },
      'F10.sum-that-brings-the-target-ratio': (q) => {
        const [ca, cl] = rs(q) as [number, number];
        const x = n(answerOf(q));
        const s = /should it pay/.test(q.prompt.text) ? -1 : 1;
        expect((ca + s * x) / (cl + s * x)).toBeCloseTo(cap(q, /([\d.]+):1/), 9);
        return x;
      },
      'F10.ratio-after-three-deals': (q) => {
        const [ca, cl, m, goods, loan, d] = rs(q) as number[] as [number, number, number, number, number, number];
        let [bank, other, owed] = [0, ca, cl];
        bank -= m / 5;
        other += goods; bank -= goods - loan; owed += loan;
        bank -= d; owed -= d;
        return (bank + other) / owed;
      },
      'F10.debt-equity-from-balances': (q) => (at(q, 'Debentures') + at(q, inLabel(q, /^Bank loan/))) / (labels(q).slice(0, 3).reduce((s, l) => s + at(q, l), 0) - at(q, 'Loss carried forward')),
      'F10.debt-service-cover': (q) => (labels(q).slice(0, 3).reduce((s, l) => s + at(q, l), 0)) / (at(q, 'Interest on the term loan') + at(q, inLabel(q, /instalment/))),
      'F10.largest-new-loan-within-the-cover': (q) => {
        const x = n(answerOf(q));
        const [present, after] = rs(q) as [number, number];
        const [old, tax, rate] = pc(q) as [number, number, number];
        const now = present * old / 100;
        const profit = after / (1 - tax / 100) + now;
        expect(profit / (now + x * rate / 100)).toBeCloseTo(cap(q, /interest (\d) times/), 8);
        return x;
      },
      'F10.stock-turnover-from-sales': (q) => {
        const [sales, a, b] = rs(q) as [number, number, number];
        return (2 * (sales - sales * pc(q)[0]! / 100)) / (a + b);
      },
      'F10.average-collection-period': (q) => {
        const credit = rs(q)[0]! * (1 - pc(q)[0]! / 100);
        const s = [1, 2].map((c) => at(q, inLabel(q, /^Debtors/), c) + at(q, 'Bills receivable', c));
        return (s[0]! + s[1]!) / 2 / (credit / 365);
      },
      'F10.time-taken-to-pay-suppliers': (q) => {
        const bought = at(q, 'Cost of goods sold') + at(q, 'Closing stock') - at(q, 'Opening stock');
        return (at(q, 'Closing creditors') + at(q, 'Closing bills payable')) / (bought / 12);
      },
      'F10.days-longer-in-stock': (q) => {
        const [a, b] = [1, 2].map((c) => at(q, 'Average stock', c) / ((at(q, 'Sales', c) * (100 - n(cellOf(q, 'Gross profit on sales', c)))) / 36_000)) as [number, number];
        return b - a;
      },
      'F10.return-on-capital-employed': (q) => {
        const d = inLabel(q, /Debentures/);
        const profit = (rs(q)[0]! * 100) / (100 - pc(q)[0]!) + (at(q, d) * n(d)) / 100;
        return (100 * profit) / (at(q, 'Share capital') + at(q, 'Reserves') + at(q, d));
      },
      'F10.return-on-equity-shareholders-funds': (q) => {
        const p = inLabel(q, /Preference/);
        return (100 * (rs(q)[0]! - (at(q, p) * n(p)) / 100)) / (at(q, 'Equity share capital') + at(q, 'Reserves'));
      },
      'F10.return-on-equity-in-three-factors': (q) => {
        const [margin, owed] = pc(q) as [number, number];
        const [assets, sales] = [1000, 1000 * cap(q, /are ([\d.]+) times/)];
        return (sales * margin) / (assets - (assets * owed) / 100);
      },
      'F10.return-after-a-loan-funded-project': (q) => {
        const [e, l, p] = rs(q) as [number, number, number];
        const [r, roce, r2, y, t] = pc(q) as number[] as [number, number, number, number, number];
        expect(r2).toBe(r);
        const before = (e + l) * roce / 100 + p * y / 100 - (l + p) * r / 100;
        return (before * (1 - t / 100) * 100) / e;
      },
      'F10.price-from-the-pe-ratio': (q) => {
        const [, e, p, profit] = rs(q) as [number, number, number, number];
        return ((profit - p * pc(q)[0]! / 100) * 10 * cap(q, /at (\d+) times/)) / e;
      },
      'F10.yield-from-payout-and-pe': (q) => {
        const eps = rs(q)[0]!;
        return (100 * eps * pc(q)[0]! / 100) / (eps * cap(q, /at ([\d.]+) times/));
      },
      'F10.market-price-to-book-value': (q) => {
        const shares = cap(q, /has ([\d,]+) equity/);
        const paid = rs(q)[0]! * pc(q)[0]! / 100;
        const market = paid / (pc(q)[1]! / 100);
        expect(at(q, 'Equity share capital')).toBe(shares * 10);
        return market / (at(q, 'Equity share capital') + at(q, 'Reserves') - at(q, inLabel(q, /Goodwill/)));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the deal question shows every start and every outcome', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) seen.add(answerOf(build<McqQuestion>(templates, 'F10.one-deal-and-the-current-ratio', seed)));
    expect(seen.size).toBe(5 + 0);
  });
});
