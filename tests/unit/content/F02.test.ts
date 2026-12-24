import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F02';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { balanceLeft, col, financeChecks, times } from './finance.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const fac = (q: McqQuestion, re: RegExp) => n(rows(q).find((r) => re.test(r[0]!))?.[1]);
/** Balance of a pot after `years` steps: it grows at `pct`, and `move` is added at the end of each year. */
const pot = (start: number, pct: number, years: number, move: (y: number) => number) => {
  let x = start;
  for (let y = 1; y <= years; y++) x = x * (1 + pct / 100) + move(y);
  return x;
};
/** The printed factors have three decimals, so a figure worked without them may be this far off. */
const nearly = (got: number, want: number, share = 0.002) => expect(Math.abs(got - want), `${got} against ${want}`).toBeLessThan(Math.abs(want) * share + 1);

describe('F02 time value of money and growth rates: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F02.value-today-of-an-uneven-stream': (q) => {
        nearly(times(col(q, 'Receipt'), col(q, 'Present')), -balanceLeft(0, col(q, 'Receipt'), pc(q)[0]!) / (1 + pc(q)[0]! / 100) ** 4);
        return times(col(q, 'Receipt'), col(q, 'Present'));
      },
      'F02.two-streams-with-the-same-total': (q) => {
        const [a, b] = [col(q, 'Offer A'), col(q, 'Offer B')];
        expect(a.reduce((x, y) => x + y)).toBe(b.reduce((x, y) => x + y));
        return times(a.map((x, i) => x - b[i]!), col(q, 'Present'));
      },
      'F02.fund-built-by-uneven-deposits': (q) => {
        const d = col(q, 'Deposit');
        const first = /at the start of/.test(q.prompt.text);
        const got = n(answerOf(q));
        nearly(got, first ? pot(d[0]!, pc(q)[0]!, 4, (y) => d[y] ?? 0) : pot(0, pc(q)[0]!, 4, (y) => d[y - 1]!));
        const f = rows(q, 1).map((r) => n(r[1]));
        return d.reduce((s, x, i) => s + x * (first ? f[3 - i]! : i === 3 ? 1 : f[2 - i]!), 0);
      },
      'F02.real-rate-after-inflation': (q) => (1 + pc(q)[0]! / 100) / (1 + pc(q)[1]! / 100) * 100 - 100,
      'F02.true-yearly-cost-of-a-loan-with-a-fee': (q) => {
        const [loan, [r, f]] = [rs(q)[0]!, pc(q) as [number, number]];
        const front = /whole interest/.test(q.prompt.text);
        const got = loan * (1 - f / 100 - (front ? r / 100 : 0));
        const back = loan * (1 + (front ? 0 : r / 100));
        return (back / got - 1) * 100;
      },
      'F02.value-of-payments-that-start-late': (q) => {
        const [first, last] = [cap(q, /end of year (\d+), and/), cap(q, /last at the end of year (\d+)/)];
        const flows = Array.from({ length: last }, (_, i) => (i + 1 >= first ? rs(q)[0]! : 0));
        const want = -balanceLeft(0, flows, pc(q)[0]!) / (1 + pc(q)[0]! / 100) ** last;
        nearly(n(answerOf(q)), want);
        return rs(q)[0]! * (fac(q, new RegExp(` ${last} years`)) - fac(q, new RegExp(` ${first - 1} years`)));
      },
      'F02.instalment-after-a-repayment-holiday': (q) => {
        const [loan, wait, times_] = [rs(q)[0]!, cap(q, /paid for (\d+) years/), cap(q, /in (\d+) equal/)];
        // The loan, grown and paid down with the answer, ends near nil.
        const left = pot(loan, pc(q)[0]!, wait + times_, (y) => (y > wait ? -n(answerOf(q)) : 0));
        expect(Math.abs(left)).toBeLessThan(loan * 0.005);
        return (loan * fac(q, new RegExp(`grows in ${wait} years`))) / fac(q, /a year for/);
      },
      'F02.loan-repaid-by-the-first-instalment': (q) => rs(q)[1]! - rs(q)[0]! * (pc(q)[0]! / 100),
      'F02.loan-still-owed-part-of-the-way': (q) => {
        const [all, paid] = [cap(q, /in (\d+) equal/), cap(q, /number (\d+) and/)];
        expect(Math.abs(pot(n(answerOf(q)), pc(q)[0]!, all - paid, () => -rs(q)[0]!))).toBeLessThan(rs(q)[0]! * 0.01);
        return rs(q)[0]! * fac(q, new RegExp(`for ${all - paid} years`));
      },
      'F02.interest-inside-a-later-instalment': (q) => {
        const [all, k] = [cap(q, /in (\d+) equal/), cap(q, /number (\d+) is/)];
        const r = pc(q)[0]! / 100;
        nearly(n(answerOf(q)), rs(q)[0]! * (1 - (1 + r) ** -(all - k + 1)));
        return rs(q)[0]! * fac(q, new RegExp(`for ${all - k + 1} years`)) * r;
      },
      'F02.value-of-a-fund-that-pays-more-each-year': (q) => {
        const [g, r] = pc(q) as [number, number];
        const fund = rs(q)[0]! / ((r - g) / 100);
        // After the first grant the fund has grown by exactly g.
        expect((fund * (1 + r / 100) - rs(q)[0]!) / fund).toBeCloseTo(1 + g / 100, 9);
        return fund;
      },
      'F02.value-of-rent-that-rises-each-year': (q) => {
        const [g, r] = pc(q) as [number, number];
        const years = cap(q, /for (\d+) years/);
        const one = Array.from({ length: years }, (_, i) => (rs(q)[0]! * (1 + g / 100) ** i) / (1 + r / 100) ** (i + 1)).reduce((a, b) => a + b, 0);
        nearly(n(answerOf(q)), one, 0.01);
        return (rs(q)[0]! / ((r - g) / 100)) * (1 - Number(/as (0\.\d{3})/.exec(q.conventions[0]!)![1]));
      },
      'F02.deposit-when-saving-starts-today': (q) => {
        const years = cap(q, /exactly (\d+) years/);
        const d = n(answerOf(q));
        nearly(pot(d, pc(q)[0]!, years, (y) => (y < years ? d : 0)), rs(q)[0]!);
        return rs(q)[0]! / fac(q, /at the end/) / (1 + pc(q)[0]! / 100);
      },
      'F02.fund-with-deposits-within-the-year': (q) => {
        const m = /every quarter/.test(q.prompt.text) ? 4 : 2;
        const [each, years, r] = [rs(q)[0]!, cap(q, /for (\d+) years/), pc(q)[0]!];
        nearly(n(answerOf(q)), pot(0, r / m, years * m, () => each));
        return each * fac(q, new RegExp(`^${r / m}% a period, ${years * m} periods$`));
      },
      'F02.deposit-when-some-money-is-in-hand': (q) => {
        const [target, hand] = rs(q) as [number, number];
        const years = cap(q, /boiler (\d+) years/);
        nearly(pot(hand, pc(q)[0]!, years, () => n(answerOf(q))), target);
        return (target - hand * fac(q, /^₹ 1 grows/)) / fac(q, /at the end/);
      },
      'F02.compound-growth-read-from-a-table': (q) => {
        const [a, b] = rs(q) as [number, number];
        const [from, to] = [...q.prompt.text.matchAll(/in (\d{4})/g)].map((m) => Number(m[1])) as [number, number];
        return Math.round(((b / a) ** (1 / (to - from)) - 1) * 1000) / 10;
      },
      'F02.average-growth-over-two-unlike-years': (q) => {
        const x = [...q.prompt.text.matchAll(/(rose|fell) by (\d+)/g)].reduce((v, m) => v * (1 + (m[1] === 'rose' ? 0.01 : -0.01) * Number(m[2])), 1);
        const g = n(answerOf(q)) / 100;
        expect((1 + g) ** 2).toBeCloseTo(x, 9);
        return g * 100;
      },
      'F02.next-figure-if-the-growth-goes-on': (q) => {
        const [a, b] = rs(q) as [number, number];
        // Three figures one step apart: the middle one squared is the product of its neighbours.
        return (b * Math.sqrt(a * b)) / a;
      },
      'F02.years-to-double-by-a-thumb-rule': (q) => (/rule of 72/.test(q.prompt.text) ? 72 / pc(q)[0]! : 0.35 + 69 / pc(q)[0]!),
      'F02.years-needed-to-clear-a-loan': (q) => {
        const [loan, pay] = rs(q) as [number, number];
        let [left, years] = [loan, 0];
        while (left > 0) { left = left * (1 + pc(q)[0]! / 100) - pay; years += 1; }
        return `${years} years`;
      },
      'F02.return-found-between-two-rates': (q) => {
        const [pay, price] = rs(q) as [number, number];
        const [a, b] = rows(q).map((r) => [n(r[0]), n(r[1])]) as [[number, number], [number, number]];
        const x = n(answerOf(q));
        // On the straight line the factor at the answer is the factor needed.
        expect(Math.abs(b[1] + ((a[1] - b[1]) * (b[0] - x)) / (b[0] - a[0]) - price / pay)).toBeLessThan(0.002);
        return b[0] - ((price / pay - b[1]) / (a[1] - b[1])) * (b[0] - a[0]);
      },
    },
  });
  financeChecks(templates, pack);

  it('a loan with a fee comes in both forms', () => {
    const forms = new Set(Array.from({ length: 40 }, (_, i) => /whole interest/.test(build<McqQuestion>(templates, 'F02.true-yearly-cost-of-a-loan-with-a-fee', i + 1).prompt.text)));
    expect(forms.size).toBe(2);
  });
});
