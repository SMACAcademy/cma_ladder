import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V14.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V14';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = Math.round;
const rows = (q: McqQuestion, i = 0) => q.prompt.tables![i]!.rows;
const g = (q: McqQuestion, start: string) => n(rows(q).find((r) => r[0]!.startsWith(start))![1]!);
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const level = (pct: number, y: number) => (1 - pow(pct, y)) / (pct / 100);
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** Factors by years, checked against the rate in their heading. */
function byYears(q: McqQuestion): number[] {
  const t = q.prompt.tables![0]!;
  const rate = Number(/([\d.]+)%/.exec(t.head[1]!)![1]);
  const f = t.rows.map((r) => n(r[1]!));
  f.forEach((x, i) => expect(x).toBeCloseTo(pow(rate, i + 1), 4));
  return f;
}
/** The rate of level payments at the ends of n years, found by halving, without the table. */
function solve(price: number, rent: number, years: number): number {
  let [low, high] = [0, 200];
  for (let i = 0; i < 80; i++) { const m = (low + high) / 2; if (rent * level(m, years) > price) low = m; else high = m; }
  return low;
}
const inr = (x: number) => `₹ ${x.toLocaleString('en-IN')}`;

describe('V14 Break-even rent, implicit rate and rent plans: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V14.lessees-highest-rent': (q) => {
        const [tax, loan] = pc(q) as [number, number];
        const k = Number(((loan * (100 - tax)) / 100).toFixed(4));
        const f = n(rows(q).find((r) => r[0]!.endsWith(`at ${k}%`))![1]!);
        expect(f).toBeCloseTo(level(k, cap(q, /for (\d) years/)), 4);
        return round((rs(q)[0]! / f) * (100 / (100 - tax)));
      },
      'V14.lessees-highest-rent-from-the-facts': (q) => {
        const [p, end, dep, care, tax, a, f] = ['Price', 'Sale', 'Depreciation', 'Upkeep', 'Tax', 'Annuity', 'Factor'].map((s) => g(q, s)) as [number, number, number, number, number, number, number];
        // Each year: rent after tax = price share − tax saved + upkeep after tax − sale share.
        const yearly = (p - end * f) / a - (dep * tax) / 100 + care * (1 - tax / 100);
        const exact = yearly / (1 - tax / 100);
        expect(Math.abs(exact - n(answerOf(q)))).toBeLessThan(2);
        return n(answerOf(q));
      },
      'V14.rent-for-a-wanted-return': (q) => round((rs(q)[0]! - rs(q)[1]! * g(q, 'Factor')) / g(q, 'Annuity')),
      'V14.lessors-lowest-rent-after-tax': (q) => {
        const [p, care] = rs(q) as [number, number];
        const [tax, k] = pc(q) as [number, number];
        const y = cap(q, /for (\d) years/);
        const a = Number(/is (\d\.\d{4})/.exec(q.conventions.join(' '))![1]);
        expect(a).toBeCloseTo(level(k, y), 4);
        const rent = n(answerOf(q));
        // The rent brings the price back: cash after tax each year times the factor.
        const cash = (rent - care) * (1 - tax / 100) + ((p / y) * tax) / 100;
        expect(Math.abs(cash * a - p)).toBeLessThan(4);
        return rent;
      },
      'V14.lowest-rent-with-falling-depreciation': (q) => {
        const [p, sale] = rs(q) as [number, number];
        const [d, tax] = pc(q).map((x) => x / 100) as [number, number];
        const f = byYears(q);
        const rent = n(answerOf(q));
        const book = p * (1 - d) ** 3;
        const flows = [0, 1, 2].map((i) => rent * (1 - tax) + p * (1 - d) ** i * d * tax + (i === 2 ? sale - (sale - book) * tax : 0));
        expect(Math.abs(total(flows.map((x, i) => x * f[i]!)) - p)).toBeLessThan(4);
        return rent;
      },
      'V14.room-between-two-rents': (q) => {
        const col = (c: number) => rows(q).slice(1).map((r) => n(r[c]!));
        const [high, low] = [1, 2].map((c) => { const [x, t, k, a] = col(c) as [number, number, number, number]; expect(a).toBeCloseTo(level(k, cap(q, /for (\d) years/)), 4); return round(x / a / (1 - t / 100)); }) as [number, number];
        return high >= low ? `Rents from ${inr(low)} to ${inr(high)}` : `No rent, as ${inr(low - high)} a year is missing`;
      },
      'V14.rent-at-the-start-of-each-year': (q) => {
        const f = byYears(q);
        return round((rs(q)[0]! - rs(q)[1]! * f.at(-1)!) / (1 + total(f) - f.at(-1)!));
      },
      'V14.rents-in-advance-with-a-fee-and-late-tax': (q) => {
        const f = byYears(q);
        const [fee, tax] = pc(q).map((x) => x / 100) as [number, number];
        const p = rs(q)[0]!;
        const rent = n(answerOf(q));
        const value = rent * (1 + total(f) - f.at(-1)!) - total(f) * (rent * fee + (rent * (1 - fee) - p / f.length) * tax);
        expect(Math.abs(value - p)).toBeLessThan(3);
        return rent;
      },
      'V14.tax-rate-that-changes-in-mid-lease': (q) => {
        const f = byYears(q);
        const [a, b] = pc(q).map((x) => x / 100) as [number, number];
        const p = rs(q)[0]!;
        const rent = n(answerOf(q));
        const value = f.reduce((s, x, i) => { const t = i < 2 ? a : b; return s + x * (rent - (rent - p / 4) * t); }, 0);
        expect(Math.abs(value - p)).toBeLessThan(3);
        return rent;
      },
      'V14.rate-hidden-in-level-rents': (q) => round(solve(rs(q)[0]!, rs(q)[1]!, cap(q, /for (\d) years/))),
      'V14.implicit-rate-between-two-trials': (q) => {
        const [p, rent, end] = rs(q) as [number, number, number];
        const y = cap(q, /for (\d) years/);
        const [[r1, v1], [r2, v2]] = rows(q).map((r) => {
          const rate = n(r[0]!);
          expect(n(r[1]!)).toBeCloseTo(level(rate, y), 4);
          expect(n(r[2]!)).toBeCloseTo(pow(rate, y), 4);
          return [rate, round(rent * n(r[1]!)) + round(end * n(r[2]!))];
        }) as [[number, number], [number, number]];
        expect(v1 > p && p > v2).toBe(true);
        const answer = round((r1 + ((v1 - p) / (v1 - v2)) * (r2 - r1)) * 100) / 100;
        // The true rate, found without the table, lies close to the straight line.
        const worth = (r: number) => rent * level(r, y) + end * pow(r, y);
        expect(worth(answer - 0.05)).toBeGreaterThan(p);
        expect(worth(answer + 0.05)).toBeLessThan(p);
        return answer;
      },
      'V14.cheapest-of-two-leases-and-a-loan': (q) => {
        const [p, a, b] = rs(q) as [number, number, number];
        const [na, nb] = [...q.prompt.text.matchAll(/(\d) rents of/g)].map((m) => Number(m[1])) as [number, number];
        const list = [[solve(p, a, na), 'Lease A'], [solve(p, b, nb), 'Lease B'], [cap(q, /price at (\d+)%/), 'The bank loan']] as [number, string][];
        const [r, name] = list.sort((x, y) => x[0] - y[0])[0]!;
        return `${name}, at ${round(r)}%`;
      },
      'V14.first-of-the-rising-rents': (q) => {
        const f = byYears(q);
        const rise = 1 + pc(q)[0]! / 100;
        return round(rs(q)[0]! / total(f.map((x, i) => x * rise ** i)));
      },
      'V14.rents-in-a-fixed-ratio': (q) => {
        const f = byYears(q);
        const parts = /ratio ([\d : ]+),/.exec(q.prompt.text)![1]!.split(' : ').map(Number);
        expect(parts).toHaveLength(f.length);
        return round((rs(q)[0]! / total(parts.map((p, i) => p * f[i]!))) * parts[cap(q, /rent of year (\d)/) - 1]!);
      },
      'V14.large-payment-at-the-end': (q) => {
        const f = byYears(q);
        return round((rs(q)[0]! - rs(q)[1]! * total(f.slice(0, -1))) / f.at(-1)!);
      },
      'V14.rents-that-start-late': (q) => round(rs(q)[0]! / total(byYears(q).slice(q.prompt.text.includes('no rent in years 1 and 2') ? 2 : 1))),
      'V14.return-on-the-lessors-own-money': (q) => {
        const [p, inst, rent] = rs(q) as [number, number, number];
        const y = cap(q, /in (\d) instalments/);
        const loan = (p * pc(q)[0]!) / 100;
        expect(Math.abs(loan / inst - level(pc(q)[1]!, y))).toBeLessThan(0.0002);
        return round(solve(p - loan, rent - inst, y));
      },
      'V14.rent-of-a-leveraged-lease': (q) => {
        const [share, lend, own] = pc(q) as [number, number, number];
        const y = cap(q, /for (\d) years/);
        const [a, b] = rows(q)[0]!.slice(1).map(Number) as [number, number];
        expect([a, b]).toEqual([expect.closeTo(level(lend, y), 4), expect.closeTo(level(own, y), 4)]);
        return round((rs(q)[0]! * share) / 100 / a + (rs(q)[0]! * (100 - share)) / 100 / b);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('some talks leave room and others do not, and each kind of finance wins at times', () => {
    const over = (id: string) => Array.from({ length: 150 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)));
    const none = over('V14.room-between-two-rents').filter((s) => s.startsWith('No rent')).length;
    expect(none).toBeGreaterThan(30);
    expect(none).toBeLessThan(110);
    const won = over('V14.cheapest-of-two-leases-and-a-loan');
    for (const way of ['Lease A', 'Lease B', 'The bank']) expect(won.filter((s) => s.startsWith(way)).length, way).toBeGreaterThan(20);
  });
});
