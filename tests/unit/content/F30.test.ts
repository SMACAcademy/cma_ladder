import { toDecimals } from '@/engine/math/round';
import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F30';
import { answerOf, at, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const has = (q: McqQuestion, re: RegExp) => (re.test(q.prompt.text) ? cap(q, re) : 0);
const INTEREST = /pays interest of ₹ ([\d,]+)/;
/** Earnings per share at a profit `e`, line by line. */
const perShare = (e: number, interest: number, tax: number, pref: number, shares: number) => {
  const before = e - interest;
  return (before - (before * tax) / 100 - pref) / shares;
};

describe('F30 leverage and EBIT-EPS: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F30.earnings-per-share-from-operating-profit': (q) => {
        const [e, debt, pref] = rs(q) as [number, number, number];
        return perShare(e, (debt * pc(q)[0]!) / 100, pc(q)[1]!, pref, cap(q, /and ([\d,]+) equity/));
      },
      'F30.earnings-per-share-after-a-change-in-sales': (q) => {
        const move = (/will rise/.test(q.prompt.text) ? 1 : -1) * pc(q)[1]!;
        const grown = (l: string) => at(q, l) * (100 + move) * 0.01;
        return perShare(grown('Sales') - grown('Variable cost') - at(q, 'Fixed operating cost'), at(q, 'Interest'), pc(q)[0]!, 0, cap(q, /has ([\d,]+) equity/));
      },
      // By the change in profit when sales go up by 1%.
      'F30.degree-of-operating-leverage': (q) => {
        const profit = (k: number) => (at(q, 'Sales') - at(q, 'Variable cost')) * k - at(q, 'Fixed operating cost');
        return (100 * (profit(1.01) - profit(1))) / profit(1);
      },
      'F30.break-even-sales-from-operating-leverage': (q) => {
        const x = n(answerOf(q));
        const s = rs(q)[0]!;
        expect(s / (s - x)).toBeCloseTo(cap(q, /is (\d+(?:\.\d+)?)\. What/), 6);
        return x;
      },
      'F30.degree-of-financial-leverage': (q) => {
        const [e, debt] = rs(q) as [number, number];
        const eps = (k: number) => perShare(e * k, (debt * pc(q)[0]!) / 100, pc(q)[1]!, 0, 1);
        return (100 * (eps(1.01) - eps(1))) / eps(1);
      },
      'F30.financial-leverage-with-preference-shares': (q) => {
        const [e, i, p] = rs(q) as [number, number, number];
        const eps = (k: number) => perShare(e * k, i, pc(q)[0]!, p, 1);
        return (100 * (eps(1.01) - eps(1))) / eps(1);
      },
      'F30.degree-of-combined-leverage': (q) => {
        const [price, cost, fixed, interest] = rs(q) as [number, number, number, number];
        const units = cap(q, /sells ([\d,]+) units/);
        const eps = (u: number) => u * (price - cost) - fixed - interest;
        return (100 * (eps(units * 1.01) - eps(units))) / eps(units);
      },
      'F30.change-in-earnings-from-a-change-in-sales': (q) => cap(q, /operating leverage of (\d+(?:\.\d+)?)/) * pc(q)[0]! * cap(q, /financial leverage of (\d+(?:\.\d+)?)/),
      'F30.fall-in-sales-that-wipes-out-earnings': (q) => 100 - (100 * (at(q, 'Fixed operating cost') + at(q, 'Interest'))) / at(q, 'Contribution'),
      'F30.negative-operating-leverage': (q) => {
        const [c, f] = rs(q) as [number, number];
        const cut = (100 * (c * 1.01 - c)) / (f - c);
        const t = String(Math.round(cut * 100) / 100);
        return `−${t}: 1% more sales cut the loss by ${t}%`;
      },
      'F30.sales-worked-back-from-the-two-degrees': (q) => {
        const s = n(answerOf(q));
        const c = s - (s * pc(q)[0]!) / 100;
        const ebit = c / cap(q, /operating leverage is (\d+(?:\.\d+)?)\. /);
        expect(ebit / (ebit - rs(q)[0]!)).toBeCloseTo(cap(q, /financial leverage is (\d+(?:\.\d+)?),/), 6);
        return s;
      },
      'F30.financial-break-even': (q) => {
        const [debt, pref] = rs(q) as [number, number];
        const [r, d, t] = pc(q) as [number, number, number];
        const e = n(answerOf(q));
        expect(perShare(e, (debt * r) / 100, t, (pref * d) / 100, 1)).toBeCloseTo(0, 4);
        return e;
      },
      'F30.indifference-point-of-shares-and-loan': (q) => {
        const [e, old, i] = [n(answerOf(q)), cap(q, /has ([\d,]+) equity/), has(q, INTEREST)];
        const [r, t] = pc(q) as [number, number];
        const loan = cap(q, /needs ₹ ([\d,]+)/);
        expect(cap(q, /issue ([\d,]+) new/) * cap(q, /at ₹ (\d+) each/)).toBe(loan);
        expect(perShare(e, i, t, 0, old + cap(q, /issue ([\d,]+) new/))).toBeCloseTo(perShare(e, i + (loan * r) / 100, t, 0, old), 8);
        return e;
      },
      'F30.indifference-point-with-preference-shares': (q) => {
        const [e, old, i] = [n(answerOf(q)), cap(q, /has ([\d,]+) equity/), has(q, INTEREST)];
        const [d, t] = pc(q) as [number, number];
        expect(perShare(e, i, t, 0, old + cap(q, /issue ([\d,]+) new/))).toBeCloseTo(perShare(e, i, t, (cap(q, /needs ₹ ([\d,]+)/) * d) / 100, old), 8);
        return e;
      },
      'F30.plan-with-the-higher-earnings-per-share': (q) => {
        const [e, old, i] = [cap(q, /and tax of ₹ ([\d,]+)/), cap(q, /has ([\d,]+) equity/), has(q, INTEREST)];
        const [r, t] = pc(q) as [number, number];
        const gap = perShare(e, i + (cap(q, /needs ₹ ([\d,]+)/) * r) / 100, t, 0, old) - perShare(e, i, t, 0, old + cap(q, /issue ([\d,]+) new/));
        const size = toDecimals(Math.abs(gap), 2).replace(/\.00$/, '');
        return `${gap > 0 ? 'Loan' : 'New shares'}, by ₹ ${size} a share`;
      },
      'F30.price-of-a-share-after-borrowing': (q) => {
        const [capital, loan] = rs(q) as [number, number];
        const [roi, r, t] = pc(q) as [number, number, number];
        return perShare((capital * roi) / 100 + (loan * roi) / 100, (loan * r) / 100, t, 0, cap(q, /in ([\d,]+) shares/)) * cap(q, /allow only (\d+)/);
      },
    },
  });
  financeChecks(templates, pack);
});
