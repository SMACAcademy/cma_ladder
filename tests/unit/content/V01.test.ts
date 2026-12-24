import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V01.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V01';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** A column of the first table that has it. */
const col = (q: McqQuestion, head: string) => {
  const t = q.prompt.tables!.find((x) => x.head.some((h) => h.startsWith(head)))!;
  const i = t.head.findIndex((h) => h.startsWith(head));
  return t.rows.map((r) => n(r[i]));
};
/** Printed factors belong to the printed rate. */
function factors(q: McqQuestion): number[] {
  const t = q.prompt.tables!.find((x) => x.head.some((h) => h.startsWith('Factor')))!;
  const rate = Number(/(\d+)%/.exec(t.head.find((h) => h.startsWith('Factor'))!)![1]);
  const f = col(q, 'Factor');
  f.forEach((x, i) => expect(x).toBeCloseTo((1 + rate / 100) ** -(i + 1), 3));
  return f;
}
const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const verdict = (x: number) => (x > 0 ? `Accept, as NPV is ${inr(x)}` : `Reject, as NPV is −${inr(x)}`);
const round = (x: number) => roundTo(x, 0);

describe('V01 project cash flows: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V01.overheads-that-count': (q) => {
        // All that is charged, less rent and the salaries of those who are there already.
        const all = add(q.prompt.tables![0]!.rows.map((r) => n(r[1])));
        const old = at(q, 'Share of factory rent') + at(q, 'Share of office salaries') - rs(q)[0]!;
        return (all - old) * (1 - pc(q)[0]! / 100);
      },
      'V01.workers-who-are-idle-now': (q) => {
        const f = factors(q);
        const [all, idle] = [cap(q, /needs (\d+) workers/), cap(q, /pays these (\d+)/)];
        const wage = rs(q)[0]! * (1 - pc(q)[0]! / 100);
        // Wages with the project less wages without it.
        return round(add(f.map((x, i) => x * (all * wage - (i < 2 ? idle * wage : 0)))));
      },
      'V01.sales-lost-to-the-new-product': (q) => {
        const [each, fixed, oldEach] = rs(q) as [number, number, number];
        const [u, lost, anyway] = [cap(q, /to sell ([\d,]+)/), cap(q, /will sell ([\d,]+)/), cap(q, /rival, ([\d,]+)/)];
        const base = 100_000;
        const withIt = u * each + (base - lost) * oldEach - fixed;
        const without = (base - anyway) * oldEach;
        return (withIt - without) * (1 - pc(q)[0]! / 100);
      },
      'V01.cost-of-land-already-owned': (q) => {
        const [paid, now, later] = rs(q) as [number, number, number];
        const t = pc(q)[0]! / 100;
        return round(now - t * (now - paid) - (later - t * (later - paid)) * cap(q, /% is (\d\.\d+)/));
      },
      'V01.working-capital-in-one-year': (q) => {
        const s = col(q, 'Sales');
        const k = cap(q, /end of year (\d)/);
        const x = round(((s[k - 1]! - s[k]!) * pc(q)[0]!) / 100);
        return x < 0 ? `${inr(x)} goes in` : `${inr(x)} comes out`;
      },
      'V01.what-working-capital-costs': (q) => {
        const [p, b] = pc(q) as [number, number];
        const f = factors(q);
        const h = col(q, 'Sales').map((x) => (x * p) / 100);
        return round(h[0]! + (h[1]! - h[0]!) * f[0]! + (h[2]! - h[1]!) * f[1]! - h[2]! * (b / 100) * f[2]!);
      },
      'V01.tax-after-a-loss': (q) => {
        const [a, b, p] = rs(q) as [number, number, number];
        let purse = a;
        purse -= b;
        expect(purse).toBeGreaterThan(0);
        return ((p - purse) * pc(q)[0]!) / 100;
      },
      'V01.a-loss-that-has-to-wait': (q) => {
        const [loss, p2, p3] = rs(q) as [number, number, number];
        const f = factors(q);
        const t = pc(q)[0]! / 100;
        const big = add([-loss, p2, p3].map((x, i) => -x * t * f[i]!));
        const small = -(p3 - (loss - p2)) * t * f[2]!;
        expect(p3).toBeGreaterThan(loss - p2);
        return round(big - small);
      },
      'V01.tax-paid-a-year-later': (q) => {
        const [cost, cash] = rs(q) as [number, number];
        const f = factors(q);
        const tax = ((cash - cost / 3) * pc(q)[0]!) / 100;
        return round(cash * (f[0]! + f[1]! + f[2]!) - tax * (f[1]! + f[2]! + f[3]!) - cost);
      },
      'V01.tax-saved-by-a-fixed-percentage': (q) => {
        const ps = col(q, 'Percentage');
        expect(add(ps)).toBeCloseTo(100, 9);
        return round(rs(q)[0]! * (ps[cap(q, /save in year (\d)/) - 1]! / 100) * (pc(q)[0]! / 100));
      },
      'V01.sale-before-the-table-ends': (q) => {
        const [cost, price] = rs(q) as [number, number];
        const ps = col(q, 'Percentage');
        const y = cap(q, /end of year (\d)/);
        const gone = add(ps.slice(0, y - 1)) + ps[y - 1]! / 2;
        const book = cost * (1 - gone / 100);
        return round(price - ((price - book) * pc(q)[0]!) / 100);
      },
      'V01.what-faster-depreciation-is-worth': (q) => {
        const [ps, f] = [col(q, 'Percentage'), factors(q)];
        const cost = rs(q)[0]!;
        const t = pc(q)[0]! / 100;
        return round(add(ps.map((p, i) => cost * (p / 100) * t * f[i]!)) - add(f.map((x) => (cost / 4) * t * x)));
      },
      'V01.new-machine-that-also-makes-more': (q) => {
        const [v1, v2, price, care, d1, d2] = rs(q) as [number, number, number, number, number, number];
        const t = pc(q)[0]! / 100;
        const year = (u: number, v: number, c: number, d: number) => { const cash = u * (price - v) - c; return cash - (cash - d) * t; };
        return year(cap(q, /would make ([\d,]+)/), v2, care, d2) - year(cap(q, /one makes ([\d,]+)/), v1, 0, d1);
      },
      'V01.last-day-of-a-replacement': (q) => {
        const [s1, s2, b2, wc] = rs(q) as [number, number, number, number];
        const t = pc(q)[0]! / 100;
        return s2 - (s2 - b2) * t + wc - (s1 - s1 * t);
      },
      'V01.overhaul-that-falls-away': (q) => {
        const [price, now, save, big, o4, n4] = rs(q) as [number, number, number, number, number, number];
        const f = factors(q);
        // Both futures in full, with running costs of 10 lakh for the old machine.
        const old = -add(f) * 1_000_000 - big * f[1]! + o4 * f[3]!;
        const fresh = now - price - add(f) * (1_000_000 - save) + n4 * f[3]!;
        return verdict(round(fresh - old));
      },
      'V01.least-saving-for-a-replacement': (q) => {
        const x = n(answerOf(q));
        const [net, extra] = rs(q) as [number, number];
        const t = pc(q)[0]! / 100;
        const a = cap(q, /years is (\d\.\d+)/);
        // At this saving the net present value is nil, to the rounding of a rupee.
        expect(Math.abs((x * (1 - t) + extra * t) * a - net)).toBeLessThan(a);
        return round((net / a - extra * t) / (1 - t));
      },
      'V01.cash-left-for-the-owners': (q) => {
        const [flow, loan] = rs(q) as [number, number];
        const [i, t] = pc(q) as [number, number];
        const [parts, y] = [cap(q, /in (\d) equal/), cap(q, /\*\*year (\d)/)];
        let open = loan;
        for (let k = 1; k < y; k++) open -= loan / parts;
        return flow - loan / parts - (open * i * (1 - t / 100)) / 100;
      },
      'V01.grant-toward-the-machine': (q) => {
        const [cost, gift] = rs(q) as [number, number];
        const years = cap(q, /over (\d) years/);
        const t = pc(q)[0]! / 100;
        return round(cost - gift * cap(q, /year 1 is (\d\.\d+)/) - ((cost - gift) / years) * t * cap(q, /years is (\d\.\d+)/));
      },
      'V01.wrong-sheet-put-right': (q) => {
        const [given, study, interest, rent] = rs(q) as [number, number, number, number];
        const a = cap(q, /factor is (\d\.\d+)/);
        return round(given + study + interest * a - rent * a);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('cash goes in and comes out, plans are accepted and rejected, sales bring gains and losses', () => {
    const seen = { stock: new Set<boolean>(), plan: new Set<boolean>(), sale: new Set<boolean>() };
    for (let seed = 1; seed <= 100; seed++) {
      seen.stock.add(answerOf(build<McqQuestion>(templates, 'V01.working-capital-in-one-year', seed)).endsWith('in'));
      seen.plan.add(answerOf(build<McqQuestion>(templates, 'V01.overhaul-that-falls-away', seed)).startsWith('Accept'));
      seen.sale.add(/There is a gain|there is a gain/.test(build<McqQuestion>(templates, 'V01.sale-before-the-table-ends', seed).explanation));
    }
    for (const s of Object.values(seen)) expect(s.size).toBe(2);
  });
});
