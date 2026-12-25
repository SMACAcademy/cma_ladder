import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F24.pack';
import type { Question } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { templates } from '@/generators/F/F24';
import { at, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const rowsOf = (q: Question) => q.prompt.tables![0]!.rows;
const notes = (q: Question) => ('conventions' in q ? q.conventions.join(' ') : '');
const say = (x: number, yes: string, no: string, tail = '') => `${x > 0 ? yes : no}₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}${tail}`;
/** Yearly percent on ₹ (100 − d) kept for some days at a price of ₹ d. */
const kept = (d: number, days: number) => (36_000 * d) / ((100 - d) * days);

describe('F24 receivables and payables: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F24.money-tied-up-in-debtors': (q) => {
        const [v, f] = pc(q) as [number, number];
        const owed = (rs(q)[0]! / 360) * cap(q, /credit of (\d+)/);
        return (owed * v) / 100 + (/at total cost/.test(notes(q)) ? (owed * f) / 100 : 0);
      },
      'F24.yearly-cost-of-funds-in-debtors': (q) => {
        const [c, k] = pc(q) as [number, number];
        const day = (rs(q)[0]! * c) / 100 / 360;
        return (Math.abs(day * cap(q, /after (\d+) days/) - day * cap(q, /make that (\d+) days/)) * k) / 100;
      },
      'F24.extra-investment-from-longer-credit': (q) => {
        const [s0, s1, f] = rs(q) as [number, number, number];
        const [d0, d1] = [cap(q, /gives (\d+)/), cap(q, /With (\d+)/)];
        const v = pc(q)[0]!;
        // Old sales for the extra days, new sales for all their days.
        return (((s0 * v) / 100 + f) * (d1 - d0)) / 360 + (((s1 - s0) * v) / 100 / 360) * d1;
      },
      'F24.gain-from-longer-credit': (q) => {
        const [v, k] = pc(q) as [number, number];
        const [s0, s1] = [at(q, 'Present'), at(q, 'Proposed')];
        const c = (l: string, i: number) => n(cellOf(q, l, i));
        const funds = ((s1 * c('Proposed', 2) - s0 * c('Present', 2)) * v * k) / 3_600_000;
        return ((s1 - s0) * (100 - v)) / 100 - (s1 * c('Proposed', 3) - s0 * c('Present', 3)) / 100 - funds;
      },
      'F24.return-on-extra-investment': (q) => {
        const [s0, s1, bad] = rs(q) as [number, number, number];
        const v = pc(q)[0]! / 100;
        const [d0, d1] = [cap(q, /credit of (\d+)/), cap(q, /With (\d+)/)];
        // Old sales wait for the extra days, new sales for all their days.
        const money = (v * (s0 * (d1 - d0) + (s1 - s0) * d1)) / 360;
        return (100 * ((s1 - s0) * (1 - v) - bad)) / money;
      },
      'F24.new-class-of-customers': (q) => {
        const [b, m, v, k] = pc(q).map((x) => x / 100) as [number, number, number, number];
        const s = rs(q)[0]!;
        const left = s - s * v - s * b - s * m - ((s * v) / 360) * cap(q, /after (\d+) days/) * k;
        return say(left, 'Accept: a net gain of ', 'Refuse: a net loss of ');
      },
      'F24.yearly-cost-of-a-discount-given': (q) => ((rs(q)[0]! - rs(q)[1]!) / 100) * pc(q)[1]! * (pc(q)[0]! / 100),
      'F24.collection-period-with-a-discount': (q) => {
        const days = [...q.prompt.text.matchAll(/day (\d+)/g)].map((m) => Number(m[1]));
        return pc(q).reduce((s, p, i) => s + p * days[i]!, 0) / 100;
      },
      'F24.gain-from-offering-a-discount': (q) => {
        const s = rs(q)[0]!;
        const [d, t, b0, b1, c, k] = pc(q).map((x) => x / 100) as [number, number, number, number, number, number];
        const cost = (days: number, bad: number, off: number) => ((s * c * days) / 360) * k + s * bad + s * off;
        return cost(cap(q, /from (\d+) to/), b0, 0) - cost(cap(q, /to (\d+) days/), b1, t * d);
      },
      'F24.gain-from-firmer-collection': (q) => {
        const [s, x] = rs(q) as [number, number];
        const [b0, b1, k] = pc(q).map((y) => y / 100) as [number, number, number];
        const cost = (days: number, bad: number) => (s / 360) * days * k + s * bad;
        return cost(cap(q, /from (\d+) to/), b0) - cost(cap(q, /to (\d+) days/), b1) - x;
      },
      'F24.cash-received-from-a-factor': (q) => {
        const x = rs(q)[0]!;
        const [c, r, i] = pc(q) as [number, number, number];
        const left = x - (x * c) / 100 - (x * r) / 100;
        return left - (((left * i) / 100) * cap(q, /for (\d+) month/)) / 12;
      },
      'F24.net-yearly-cost-of-factoring': (q) => {
        const [s, office] = rs(q) as [number, number];
        const [c, a, i, b] = pc(q).map((x) => x / 100) as [number, number, number, number];
        const debts = (s * cap(q, /credit of (\d+)/)) / 360;
        return s * c + debts * a * i - office - s * b;
      },
      'F24.with-or-without-recourse': (q) => {
        const [s, x] = rs(q) as [number, number];
        const [w, no, b] = pc(q).map((y) => y / 100) as [number, number, number];
        return say(s * w + s * b + x - s * no, 'Without recourse, by ', 'With recourse, by ', ' a year');
      },
      'F24.average-collection-period': (q) => rs(q)[2]! / ((rs(q)[0]! - rs(q)[1]!) / 360),
      'F24.expected-loss-from-an-ageing-table': (q) => rowsOf(q).reduce((s, r) => s + (n(r[1]) * n(r[2])) / 100, 0),
      'F24.share-of-overdue-debts': (q) => {
        const limit = cap(q, /gives (\d+)/);
        const rows = rowsOf(q).map((r) => ({ from: Number(/\d+/.exec(r[0]!)![0]), sum: n(r[1]) }));
        const late = rows.filter((x) => x.from >= limit).reduce((s, x) => s + x.sum, 0);
        return (100 * late) / rows.reduce((s, x) => s + x.sum, 0);
      },
      'F24.cost-of-a-discount-not-taken': (q) => kept(pc(q)[0]!, cap(q, /due on day (\d+)/) - cap(q, /within (\d+)/)),
      'F24.discount-not-taken-and-late-payment': (q) => kept(pc(q)[0]!, cap(q, /price in (\d+)/) + cap(q, /pays (\d+)/) - cap(q, /within (\d+)/)),
      'F24.compound-cost-of-a-discount-not-taken': (q) => {
        const d = pc(q)[0]!;
        const extra = cap(q, /on day (\d+)/) - cap(q, /within (\d+)/);
        let grown = 100;
        for (let day = extra; day <= 360; day += extra) grown /= 1 - d / 100;
        return grown - 100;
      },
      'F24.borrow-to-take-a-discount': (q) => {
        const x = rs(q)[0]!;
        const [d, i] = pc(q) as [number, number];
        const loan = x * (1 - d / 100);
        return x - loan * (1 + ((i / 100) * (cap(q, /price in (\d+)/) - cap(q, /within (\d+)/))) / 360);
      },
    },
  });
  financeChecks(templates, pack);

  it('money with paise is printed with two decimals', () => {
    const t = templates.find((x) => x.id === 'F24.cost-of-a-discount-not-taken')!;
    for (let seed = 1; seed <= 60; seed++) expect(JSON.stringify(buildQuestion(t, seed).question)).not.toMatch(/₹ [\d,]+\.\d(?!\d)/);
  });
});
