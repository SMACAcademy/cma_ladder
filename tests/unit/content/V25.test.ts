import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V25.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/V/V25';
import { answerOf, build, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

/** Every figure of a text in the order in which it is printed. */
const all = (s: string) => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
const text = (q: McqQuestion) => all(q.prompt.text);
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹,+\s]/g, '').replace('−', '-'))));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Rate of flows by steps, a third way beside the formula and the halving. */
const rate = (flows: number[]) => { let r = 0.1; for (let k = 0; k < 100; k++) { const f = (x: number) => sum(flows.map((c, i) => c / (1 + x) ** i)); r -= (f(r) * 1e-6) / (f(r + 1e-6) - f(r)); } return r * 100; };

describe('V25 Net asset value, loads and returns: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V25.nav-from-a-statement-of-assets': (q) => { const v = rows(q).map((r) => r[1]!); return (sum(v.slice(1, 5)) - v[5]! - v[6]!) / all(q.conventions[0]!)[0]!; },
      'V25.nav-with-interest-and-fees-of-the-days': (q) => { const [shares, face, clean, c, days, fee, mean, units] = text(q) as [number, number, number, number, number, number, number, number]; return (shares + clean + (face * c * days) / 36_500 - (mean * fee * days) / 36_500) / units; },
      'V25.nav-from-sector-indices': (q) => { const [face, price, , cash, owed, units] = text(q) as [number, number, number, number, number, number]; return (sum(rows(q).map((r) => (r[1]! * r[3]!) / r[2]!)) + (face * price) / 100 + cash - owed) / units; },
      'V25.nav-after-a-day-of-trades-and-new-money': (q) => {
        const [cash, more, noon, fresh, units] = text(q) as [number, number, number, number, number];
        const [p, r] = rows(q) as [number[], number[]];
        const nav = (p[1]! * p[3]! + (r[1]! + more) * r[3]! + cash - more * noon) / units;
        // With the new money and its units in, the NAV is the same.
        expect((nav * units + fresh) / (units + fresh / nav)).toBeCloseTo(nav, 9);
        return nav;
      },
      'V25.nav-after-units-at-a-wrong-price': (q) => { const [right, wrong, fresh, old] = text(q) as [number, number, number, number]; return (old * right + fresh * wrong) / (old + fresh); },
      'V25.money-after-an-exit-load': (q) => { const [older, newer, out, nav, load] = text(q) as [number, number, number, number, number]; expect(out - older).toBeLessThan(newer); return nav * (older + ((out - older) * (100 - load)) / 100); },
      'V25.price-and-nav-with-a-front-load': (q) => { const [load, x] = text(q) as [number, number]; return q.prompt.text.includes('What does a buyer pay') ? x / (1 - load / 100) : x * (1 - load / 100); },
      'V25.nav-for-a-wished-return-after-the-load': (q) => { const [nav, months, wish, load] = text(q) as [number, number, number, number]; return (nav + (nav * wish * months) / 1200) / (1 - load / 100); },
      'V25.yearly-return-from-some-days': (q) => { const [start, days, end, income, gain] = text(q) as [number, number, number, number, number]; return (((end + income + gain - start) / start) * 36_500) / days; },
      'V25.days-held-from-a-yearly-yield': (q) => { const [put, start, paid, end, y] = text(q) as [number, number, number, number, number]; return (Math.abs((put / start) * end + paid - put) / put / (y / 100)) * 365; },
      'V25.nav-behind-a-yearly-return': (q) => { const f = text(q); const one = q.prompt.text.includes('In the next month'); const [start, months, income, gain, r] = (one ? [f[0], 1, f[1], f[2], f[3]] : f) as [number, number, number, number, number]; return start * (1 + (r * months) / 1200) - income - gain; },
      'V25.return-on-a-fund-with-a-changing-gap': (q) => {
        const [n0, g0, n1, g1, pay] = text(q) as [number, number, number, number, number];
        const s = [...q.prompt.text.matchAll(/% (below|above) its/g)].map((m) => (m[1] === 'below' ? -1 : 1)) as [number, number];
        const [a, b] = [roundTo(n0 * (1 + (s[0] * g0) / 100), 2), roundTo(n1 * (1 + (s[1] * g1) / 100), 2)];
        const r = ((b + pay - a) / a) * 100;
        expect(answerOf(q).startsWith('−')).toBe(r < 0);
        return Math.abs(r);
      },
      'V25.scheme-with-the-best-yearly-yield': (q) => { const y = rows(q).map((r) => ((r[3]! + r[2]! - r[1]!) / r[1]! / r[4]!) * 365); return q.prompt.tables![0]!.rows[y.indexOf(Math.max(...y))]![0]!; },
      'V25.return-when-payouts-buy-units': (q) => { const [units, start, pay, mid, end] = text(q) as [number, number, number, number, number]; const more = roundTo((units * pay) / mid, 3); return (((units + more) * end - units * start) / (units * start)) * 100; },
      'V25.worth-of-a-holding-after-two-bonus-issues': (q) => { const [units, a, b, c, d, nav] = text(q) as [number, number, number, number, number, number]; const one = units + (units * a) / b; return (one + (one * c) / d) * nav; },
      'V25.money-invested-when-the-records-are-lost': (q) => { const [last, pay, end, g] = text(q) as [number, number, number, number]; const before = (last * end) / (end + pay); return (before * end) / (1 + g / 100); },
      'V25.final-nav-from-units-and-yields': (q) => { const [units, , pct, mid, years, y] = text(q) as [number, number, number, number, number, number]; return (units * 10 * (1 + (y / 100) * years)) / roundTo(units + (units * pct * 0.1) / mid, 3); },
      'V25.expense-ratio-on-average-assets': (q) => { const [open, close] = text(q) as [number, number]; return sum(rows(q).map((r) => r[1]!)) / ((open + close) / 2); },
      'V25.return-the-pool-must-earn': (q) => { const [wish, , initial, running] = text(q) as [number, number, number, number]; const r = (wish / (100 - initial)) * 100 + running; expect((100 - initial) * (r - running) / 100).toBeCloseTo(wish, 9); return r; },
      'V25.earned-before-expenses': (q) => { const [start, end, pay, e] = text(q) as [number, number, number, number]; return ((end - start + pay + (((start + end) / 2) * e) / 100) / start) * 100; },
      'V25.time-weighted-return-of-a-holding': (q) => { let [start, g] = [text(q)[0]!, 1]; const t = rows(q); for (const r of t) { g *= r[1]! / start; start = r[1]! + (Number.isNaN(r[2]!) ? 0 : r[2]!); } return (g ** (1 / t.length) - 1) * 100; },
      'V25.rupee-weighted-return-of-two-years': (q) => { const [a, , b, c] = text(q) as [number, number, number, number]; return rate([-a, q.prompt.text.includes('more was put in') ? -b : b, c]); },
    },
  });
  financeChecks(templates, pack);

  it('signed answers come out on both sides of nil', () => {
    const signs = new Set<boolean>();
    for (let seed = 1; seed <= 300; seed++) signs.add(answerOf(build<McqQuestion>(templates, 'V25.return-on-a-fund-with-a-changing-gap', seed)).startsWith('−'));
    expect(signs.size).toBe(2);
  });
});
