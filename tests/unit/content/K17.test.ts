import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K17';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const signed = (s: string) => (s.startsWith('−') ? -1 : 1) * n(s.replace('−', ''));

describe('K17 product life cycle costing: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K17.profit-over-the-whole-life': (q) => {
        // All sales, less all costs, in two sums.
        const sales = add(rows(q).map((r) => n(r[1]) * n(r[2])));
        const cost = add(rows(q).map((r) => n(r[1]) * n(r[3]) + n(r[4]))) + rs(q)[0]! + rs(q)[1]!;
        return sales - cost;
      },
      'K17.life-cost-of-one-unit': (q) => {
        const units = cap(q, /sell ([\d,]+)/);
        return add(rows(q).map((r) => n(r[1]) / units)) + rs(q)[0]!;
      },
      'K17.repairs-in-one-year': (q) => {
        const y = cap(q, /in year (\d)/);
        const [a, b] = pc(q) as [number, number];
        const faults = [y, y - 1].map((k, i) => (n(rows(q)[k - 1]![1]) / 100) * [a, b][i]!);
        return add(faults) * rs(q)[0]!;
      },
      'K17.year-in-which-the-money-is-back': (q) => {
        const xs = rows(q).map((r) => signed(r[1]!));
        let total = 0;
        const totals = xs.map((x) => (total += x));
        const year = totals.findIndex((t, i) => t >= 0 && totals.slice(i).every((z) => z >= 0));
        expect(totals[year - 1]!).toBeLessThan(0);
        return `Year ${year}`;
      },
      'K17.margin-behind-the-yearly-reports': (q) => {
        const [d, e] = rs(q) as [number, number];
        return ((add(rows(q).map((r) => signed(r[2]!))) - d - e) / add(rows(q).map((r) => n(r[1])))) * 100;
      },
      'K17.share-paid-before-the-first-sale': (q) => {
        const xs = rows(q).map((r) => n(r[1]));
        return (1 - add(xs.slice(2)) / add(xs)) * 100;
      },
      'K17.cost-settled-but-not-yet-paid': (q) => {
        const [c, s] = pc(q) as [number, number];
        // Whole life less what is paid, less what is still open.
        const t = rs(q)[0]!;
        return t - (t * s) / 100 - (t * (100 - c)) / 100;
      },
      'K17.last-costs-carried-by-each-unit': (q) => {
        const units = cap(q, /sell ([\d,]+)/);
        const [handle, worth, line] = rs(q) as [number, number, number];
        const back = (units * pc(q)[0]!) / 100;
        return (back * handle - back * worth + line) / units;
      },
      'K17.value-today-of-a-product-life': (q) => {
        const [d, w, e] = rs(q) as [number, number, number];
        const r = pc(q)[0]!;
        // The printed factors are those of the rate, to three places.
        rows(q).forEach((row, i) => expect(n(row[2])).toBeCloseTo(1 / (1 + r / 100) ** (i + 1), 3));
        const f = rows(q).map((row) => n(row[2]));
        const cash = [n(rows(q)[0]![1]), n(rows(q)[1]![1]), n(rows(q)[2]![1]), n(rows(q)[3]![1]) + w, -e];
        return (add(cash.map((x, i) => x * f[i]!)) - d - w) * 1_00_000;
      },
      'K17.price-that-earns-the-life-profit': (q) => {
        const price = n(answerOf(q));
        const [d, v, y, e] = rs(q) as [number, number, number, number];
        const units = add(rows(q).map((r) => n(r[1])));
        expect(units * price - units * v - d - 4 * y - e).toBeCloseTo((units * price * pc(q)[0]!) / 100, 2);
        return price;
      },
      'K17.units-that-recover-the-life-cost': (q) => {
        const u = n(answerOf(q));
        const [d, l, e, p, v, rep] = rs(q) as [number, number, number, number, number, number];
        expect(u * p - u * v - ((u * pc(q)[0]!) / 100) * rep - d - l - e).toBeCloseTo(0, 2);
        return u;
      },
      'K17.best-price-plan-for-the-life': (q) => {
        const v = rs(q)[0]!;
        const gain = rows(q).map((r) => [r[0]!, n(r[2]) * (n(r[1]) - v) + n(r[4]) * (n(r[3]) - v) - (r[5] === 'Nil' ? 0 : n(r[5]))] as const);
        return [...gain].sort((a, b) => b[1] - a[1])[0]![0];
      },
      'K17.price-cut-and-whole-batches': (q) => {
        const [p, v, low, setup] = rs(q) as [number, number, number, number];
        const [a, b, size] = [cap(q, /sells ([\d,]+)/), cap(q, /sales to ([\d,]+)/), cap(q, /up to ([\d,]+\d),/)];
        const batches = (u: number) => Math.floor((u + size - 1) / size);
        // Lost on the old units, gained on the new ones, less batches.
        return (b - a) * (low - v) - a * (p - low) - (batches(b) - batches(a)) * setup;
      },
      'K17.on-time-or-on-budget': (q) => {
        const [extra, drop, p, v] = rs(q) as [number, number, number, number];
        return cap(q, /lose ([\d,]+)/) * (p - v) + cap(q, /other ([\d,]+)/) * drop - extra;
      },
      'K17.dearer-design-over-the-life': (q) => {
        const [design, tools, save, repair] = rs(q) as [number, number, number, number];
        const [a, b] = pc(q) as [number, number];
        const perYear = cap(q, /sell ([\d,]+)/) * (save + ((a - b) / 100) * repair);
        return perYear * cap(q, /for (\d) years/) - design - tools;
      },
      'K17.last-year-worth-making-it': (q) => {
        const left = rows(q).map((r) => n(r[1]) - n(r[2]));
        // Stopping after year k gives the sum up to k: the largest sum wins.
        const sums = left.map((_, i) => add(left.slice(0, i + 1)));
        return `After year ${sums.indexOf(Math.max(...sums)) + 5}`;
      },
      'K17.gain-from-a-second-life': (q) => {
        const [cost, c, d] = rs(q) as [number, number, number];
        const extra = add(rows(q).map((r) => n(r[2]))) - add(rows(q).map((r) => n(r[1])));
        const moved = (extra * pc(q)[0]!) / 100;
        return (extra - moved) * c + moved * (c - d) - cost;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('stopping points and price plans vary', () => {
    const [stop, plan] = [new Set<string>(), new Set<string>()];
    for (let seed = 1; seed <= 100; seed++) {
      stop.add(answerOf(build<McqQuestion>(templates, 'K17.last-year-worth-making-it', seed)));
      plan.add(answerOf(build<McqQuestion>(templates, 'K17.best-price-plan-for-the-life', seed)));
    }
    expect(stop.size).toBe(3);
    expect(plan.size).toBe(4);
  });
});
