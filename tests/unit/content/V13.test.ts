import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V13.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V13';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = Math.round;
const rows = (q: McqQuestion, i = 0) => q.prompt.tables![i]!.rows;
/** A figure of the list whose label starts so. */
const g = (q: McqQuestion, start: string, i = 0) => n(rows(q, i).find((r) => r[0]!.startsWith(start))![1]!);
const says = (d: number) => `${d > 0 ? 'Lease' : 'Buy'}, as it is cheaper by ₹ ${Math.abs(round(d)).toLocaleString('en-IN')}`;
const pow = (pct: number, y: number) => (1 + pct / 100) ** -y;
const level = (pct: number, y: number) => (1 - pow(pct, y)) / (pct / 100);
/** Printed factors belong to the rates and years in their labels. */
function trueFactors(q: McqQuestion) {
  for (const t of q.prompt.tables ?? []) for (const r of t.rows) {
    const a = /^Annuity factor for (\d) years at ([\d.]+)%/.exec(r[0]!);
    if (a) expect(n(r[1]!)).toBeCloseTo(level(Number(a[2]), Number(a[1])), 4);
    const f = /^Factor for the end of year (\d) at ([\d.]+)%/.exec(r[0]!);
    if (f) expect(n(r[1]!)).toBeCloseTo(pow(Number(f[2]), Number(f[1])), 4);
  }
}

describe('V13 Lease or buy: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V13.value-of-level-rents-after-tax': (q) => {
        trueFactors(q);
        const [tax, loan] = pc(q) as [number, number];
        const k = (loan * (100 - tax)) / 100;
        return round((rs(q)[0]! * (100 - tax) * n(rows(q).find((r) => r[0]!.endsWith(`at ${k}%`))![1]!)) / 100);
      },
      'V13.rent-quoted-for-each-thousand': (q) => (rs(q)[0]! / 1000) * rs(q)[1]! * 12 * (1 - pc(q)[0]! / 100),
      'V13.rents-in-advance-with-tax-at-the-end': (q) => {
        const f = rows(q).map((r) => n(r[1]!));
        const k = Number(/([\d.]+)%/.exec(q.prompt.tables![0]!.head[1]!)![1]);
        f.forEach((x, i) => expect(x).toBeCloseTo(pow(k, i + 1), 4));
        const rent = rs(q)[0]!;
        const all = f.reduce((a, b) => a + b, 0);
        return round(rent * (1 + all - f.at(-1)!) - rent * (pc(q)[0]! / 100) * all);
      },
      'V13.rate-for-flows-fixed-by-contract': (q) => pc(q)[0]! * (1 - pc(q)[2]! / 100),
      'V13.tax-saved-on-interest-of-a-later-year': (q) => {
        const [loan, inst] = rs(q) as [number, number];
        const [b, tax] = pc(q) as [number, number];
        const y = cap(q, /of year (\d) save/);
        expect(inst).toBeCloseTo(loan / Number(level(b, cap(q, /in (\d) equal/)).toFixed(4)), 0);
        // What is owed after y − 1 years, in one step, then the interest on it.
        const g1 = 1 + b / 100;
        const owed = loan * g1 ** (y - 1) - (inst * (g1 ** (y - 1) - 1)) / (g1 - 1);
        const exact = (owed * b * tax) / 10_000;
        expect(Math.abs(exact - n(answerOf(q)))).toBeLessThan(2);
        return n(answerOf(q));
      },
      'V13.payment-on-a-loan-in-equal-parts': (q) => {
        const [loan, part] = rs(q) as [number, number];
        const [b, tax] = pc(q) as [number, number];
        return round(part + (loan - (cap(q, /in year (\d)/) - 1) * part) * (b / 100) * (1 - tax / 100));
      },
      'V13.net-cash-of-the-buyer-in-a-year': (q) => {
        const [price, inst] = rs(q) as [number, number];
        const [b, tax] = pc(q) as [number, number];
        const years = cap(q, /over (\d) years/);
        const owed = q.prompt.text.includes('buying in year 1') ? price : price * (1 + b / 100) - inst;
        const exact = inst - (tax / 100) * ((owed * b) / 100 + price / years);
        expect(Math.abs(exact - n(answerOf(q)))).toBeLessThan(2);
        return n(answerOf(q));
      },
      'V13.cost-of-owning-without-the-loan-table': (q) => {
        trueFactors(q);
        const [price, end] = rs(q) as [number, number];
        const [loan, tax] = pc(q) as [number, number];
        expect(rows(q)[0]![0]).toContain(`at ${(loan * (100 - tax)) / 100}%`);
        return round(price - ((price - end) / cap(q, /over (\d) years/)) * (tax / 100) * g(q, 'Annuity') - end * g(q, 'Factor'));
      },
      'V13.what-the-sale-at-the-end-is-worth': (q) => {
        const [price, gross] = rs(q) as [number, number];
        const [d, fee, tax] = pc(q) as [number, number, number];
        const [, k, f] = /At ([\d.]+)%, the factor for the end of year 3 is ([\d.]+\d)/.exec(q.conventions.join(' '))!;
        expect(Number(f)).toBeCloseTo(pow(Number(k), 3), 4);
        const net = gross * (1 - fee / 100);
        const book = price * (1 - d / 100) ** 3;
        return round((net - (tax / 100) * (net - book)) * Number(f));
      },
      'V13.lease-or-buy-in-one-table': (q) => {
        trueFactors(q);
        const [price, end, dep, tax] = ['Price', 'Sale', 'Depreciation', 'Tax'].map((s) => g(q, s)) as [number, number, number, number];
        expect(end + dep * Number(/for (\d) years/.exec(q.prompt.text)![1])).toBe(price);
        const a = g(q, 'Annuity');
        return says(price - round(dep * (tax / 100) * a) - round(end * g(q, 'Factor')) - round(g(q, 'Rent') * (1 - tax / 100) * a));
      },
      'V13.one-wrong-line-in-the-managers-sheet': (q) => {
        trueFactors(q);
        const tax = pc(q)[0]! / 100;
        const [a, f] = [g(q, 'Annuity', 1), g(q, 'Factor', 1)];
        const price = n(rows(q)[0]![2]!);
        const [rent, dep] = [1, 2].map((i) => n(/₹ [\d,]+/.exec(rows(q)[i]![1]!)![0]));
        const end = price - dep! * cap(q, /lease of (\d) years/);
        const right = [rent! * (1 - tax) * a, dep! * tax * a, end * f].map(round);
        const shown = [1, 2, 3].map((i) => n(rows(q)[i]![2]!));
        expect(right.filter((x, i) => Math.abs(x - shown[i]!) > 1)).toHaveLength(1);
        return says(price - right[0]! - right[1]! - right[2]!);
      },
      'V13.lessor-who-pays-for-upkeep': (q) => {
        const [rent, price, care] = rs(q) as [number, number, number];
        const tax = pc(q)[0]! / 100;
        const [, y, a] = /for (\d) years is ([\d.]+\d)/.exec(q.conventions.join(' '))!;
        const own = price - round((price / Number(y)) * tax * Number(a)) + round(care * (1 - tax) * Number(a));
        return says(own - round(rent * (1 - tax) * Number(a)));
      },
      'V13.net-advantage-with-two-rates': (q) => {
        const tax = g(q, 'Tax rate') / 100;
        const [price, rent, dep, ab, ak, saved] = ['Price', 'Rent', 'Depreciation', 'Loan', 'Cost of capital', 'Tax saved'].map((s) => g(q, s)) as [number, number, number, number, number, number];
        const y = Number(/each of (\d)/.exec(rows(q)[1]![0]!)![1]);
        const [b, k] = [4, 5].map((i) => Number(/at (\d+)%/.exec(rows(q)[i]![0]!)![1])) as [number, number];
        expect(ab).toBeCloseTo(level(b, y), 4);
        expect(ak).toBeCloseTo(level(k, y), 4);
        // The printed tax saving on interest belongs to the loan whose instalments equal the rents.
        let owed = rent * level(b, y);
        let pv = 0;
        for (let i = 1; i <= y; i++) { const x = (owed * b) / 100; owed += x - rent; pv += x * tax * pow(k, i); }
        expect(Math.abs(pv - saved)).toBeLessThan(1200);
        return says(price - round(rent * ab) + round(rent * tax * ak) - round(dep * tax * ak) - saved);
      },
      'V13.does-another-rate-turn-the-choice': (q) => {
        const [low, high] = pc(q) as [number, number];
        const cost = (col: number, pct: number) => rows(q).reduce((s, r, i) => s + n(r[col]!) * pow(pct, i + 1), 0);
        const [a, b] = [low, high].map((x) => (cost(1, x) < cost(2, x) ? 'Lease' : 'Buy')) as [string, string];
        return a === b ? `${a} at both rates` : `${a} at ${low}%, but ${b.toLowerCase()} at ${high}%`;
      },
      'V13.firm-that-pays-no-tax-for-years': (q) => {
        trueFactors(q);
        const [price, rent] = rs(q) as [number, number];
        return says(price - round(rent * n(rows(q).find((r) => r[0]!.endsWith(`at ${pc(q)[0]!}%`))![1]!)));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('leasing and buying both win, and a rate turns the choice often enough', () => {
    for (const id of ['V13.lease-or-buy-in-one-table', 'V13.one-wrong-line-in-the-managers-sheet', 'V13.lessor-who-pays-for-upkeep', 'V13.net-advantage-with-two-rates', 'V13.firm-that-pays-no-tax-for-years']) {
      const lease = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((s) => s.startsWith('Lease')).length;
      expect(lease, id).toBeGreaterThan(25);
      expect(lease, id).toBeLessThan(75);
    }
    const turns = Array.from({ length: 100 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V13.does-another-rate-turn-the-choice', i + 1))).filter((s) => s.includes('but')).length;
    expect(turns).toBeGreaterThan(20);
    expect(turns).toBeLessThan(75);
  });
});
