import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A64.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A64';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rate = (q: McqQuestion) => pc(q)[0] as number;
const four = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((x) => n(x[1])) as [number, number, number, number];
const row = (q: McqQuestion, i: number) => n(q.prompt.tables?.[0]?.rows[i]?.[1]);

describe('A64 taxes on income: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A64.current-tax': (q) => {
        const [profit, book, tax, fine] = four(q);
        // The total expense, less the tax that is put off.
        return ((profit + fine) * rate(q) - (tax - book) * rate(q)) / 100;
      },
      'A64.total-tax-expense': (q) => {
        const [profit, book, tax, fine] = four(q);
        const payable = ((profit + book - tax + fine) * rate(q)) / 100;
        return payable + ((tax - book) * rate(q)) / 100;
      },
      'A64.deferred-tax-of-the-year': (q) => {
        const [book, tax] = rs(q) as [number, number];
        const x = ((book - tax) * rate(q)) / 100;
        return `A ${x < 0 ? 'charge' : 'credit'} of ₹ ${Math.abs(x).toLocaleString('en-IN')}`;
      },
      'A64.asset-for-costs-allowed-when-paid': (q) => ((at(q, 'Bonus to staff, unpaid') + at(q, 'Local taxes, unpaid')) * rate(q)) / 100,
      'A64.deferred-tax-balance-after-two-years': (q) => {
        const cost = rs(q)[0] as number;
        const [w, t] = pc(q) as [number, number];
        const book = cost / cap(q, /over (\d+) years/);
        let left = cost;
        let gap = 0;
        for (let y = 0; y < 2; y++) {
          const allowed = (left * w) / 100;
          left -= allowed;
          gap += allowed - book;
        }
        return (gap * t) / 100;
      },
      'A64.charge-when-the-rate-changes': (q) => {
        const [open, old, add] = rs(q) as [number, number, number];
        const [t0, t1] = pc(q) as [number, number];
        expect((old * t0) / 100).toBe(open);
        return (add * t1 + old * (t1 - t0)) / 100;
      },
      'A64.asset-for-losses-with-limited-evidence': (q) => {
        expect(row(q, 0) + row(q, 1)).toBeLessThan(rs(q)[0] as number);
        return ((row(q, 0) + row(q, 1)) * rate(q)) / 100;
      },
      'A64.tax-expense-under-minimum-tax': (q) => {
        const [profit, gap] = rs(q) as [number, number];
        const [t, m] = pc(q) as [number, number];
        expect((profit - gap) * t).toBeLessThan(profit * m);
        return (profit * m + gap * t) / 100;
      },
      'A64.balance-after-set-off': (q) => {
        const [owed, home, abroad] = [row(q, 0), row(q, 1), row(q, 2)];
        // The net position of all, with the foreign asset put back.
        return owed - home - abroad + abroad;
      },
      'A64.liability-with-a-tax-holiday': (q) => {
        const [a, b, inside] = rs(q) as [number, number, number];
        // The first to arise reverse first.
        const [leftA, leftB] = [Math.max(0, a - inside), b - Math.max(0, inside - a)];
        return ((leftA + leftB) * rate(q)) / 100;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('never uses the minimum tax rate of 15%, which was replaced from 1 April 2026', () => {
    for (let s = 1; s <= 100; s++) expect(pc(build<McqQuestion>(templates, 'A64.tax-expense-under-minimum-tax', s))[1]).not.toBe(15);
    expect(JSON.stringify(pack)).not.toMatch(/minimum tax is 15%/);
  });

  it('asks for charges and for credits', () => {
    const kinds = Array.from({ length: 100 }, (_, i) => {
      const q = build<McqQuestion>(templates, 'A64.deferred-tax-of-the-year', i + 1);
      return (rs(q)[1] as number) > (rs(q)[0] as number);
    }).filter(Boolean).length;
    expect(kinds).toBeGreaterThan(30);
    expect(kinds).toBeLessThan(75);
  });
});
