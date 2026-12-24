import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F31.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F31';
import { answerOf, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const ratio = (q: McqQuestion) => [cap(q, /(\d) new for/), cap(q, /every (\d) held/)] as [number, number];
/** Present value of a flow that grows, added up year by year. */
const growing = (d: number, g: number, k: number) => {
  let [sum, flow] = [0, d];
  for (let t = 1; t <= 4000; t++) {
    sum += flow / (1 + k) ** t;
    flow *= 1 + g;
  }
  return sum;
};

describe('F31 dividend decisions: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F31.dividend-yield': (q) => (pc(q)[0]! / 10 / rs(q).at(-1)!) * 100,
      'F31.price-by-walter': (q) => {
        const [e, d] = rs(q) as [number, number];
        const [r, k] = pc(q) as [number, number];
        // Dividends for ever, and each year a new project whose gain is itself for ever.
        const gain = ((e - d) * r) / k;
        return (d + gain) / (k / 100);
      },
      'F31.price-after-a-bonus-issue': (q) => {
        const [a, o] = ratio(q);
        return (rs(q).at(-1)! * o) / (a + o);
      },
      'F31.price-by-gordon': (q) => {
        const [b, r, k] = pc(q) as [number, number, number];
        return growing(rs(q)[0]! * (1 - b / 100), (b * r) / 10_000, k / 100);
      },
      'F31.best-payout-by-walter': (q) => {
        const e = rs(q)[0]!;
        const [r, k] = pc(q) as [number, number];
        const price = [0, 0.25, 0.5, 0.75, 1].map((p) => (100 * (e * p + ((e * (1 - p)) * r) / k)) / k);
        const top = price.indexOf(Math.max(...price));
        expect(answerOf(q).startsWith(top === 0 ? 'Pay out nothing' : 'Pay out everything')).toBe(true);
        expect(n(/₹.*$/.exec(answerOf(q))![0])).toBeCloseTo(price[top]!, 6);
        return answerOf(q);
      },
      'F31.price-at-the-end-of-the-year': (q) => {
        const [p, d] = rs(q) as [number, number];
        const end = n(answerOf(q));
        expect((end + d) / (1 + pc(q)[0]! / 100)).toBeCloseTo(p, 6);
        return end;
      },
      'F31.money-to-raise-by-new-shares': (q) => {
        const [profit, d, invest] = rs(q) as [number, number, number];
        return invest - profit + cap(q, /has ([\d,]+) shares/) * d;
      },
      'F31.dividend-by-lintner': (q) => {
        const [last, e] = rs(q) as [number, number];
        const c = cap(q, /speed of ([\d.]+\d)/);
        return last * (1 - c) + c * (e * pc(q)[0]!) / 100;
      },
      'F31.residual-dividend': (q) => {
        const [profit, invest] = rs(q) as [number, number];
        const [d, e] = [cap(q, /at (\d) :/), cap(q, /at \d : (\d(?:\.\d)?)/)];
        const paid = n(answerOf(q));
        expect((invest - (profit - paid)) / (profit - paid)).toBeCloseTo(d / e, 9);
        return paid;
      },
      'F31.reserves-after-a-bonus-issue': (q) => {
        const [a, o] = ratio(q);
        const left = n(answerOf(q));
        const shares = cap(q, /has ([\d,]+) fully/);
        // Capital and reserves together are the same as before.
        expect(((shares * (a + o)) / o) * 10 + left).toBeCloseTo(shares * 10 + rs(q)[1]!, 4);
        return left;
      },
      'F31.return-from-a-price-by-walter': (q) => {
        const [p, e, d] = rs(q) as [number, number, number];
        const k = pc(q)[0]!;
        const r = n(answerOf(q));
        expect((100 * (d + (r / k) * (e - d))) / k).toBeCloseTo(p, 1);
        return r;
      },
      'F31.price-change-by-gordon': (q) => {
        const e = rs(q)[0]!;
        const [r, k, a, b] = pc(q) as [number, number, number, number];
        const price = (x: number) => growing((e * x) / 100, ((100 - x) * r) / 10_000, k / 100);
        const change = price(b) - price(a);
        const said = answerOf(q);
        expect(Math.abs(change)).toBeCloseTo(n(said), 3);
        expect(said.startsWith('Up')).toBe(change > 0);
        return said;
      },
      'F31.new-shares-to-issue': (q) => {
        const [p, e, d, i] = rs(q) as [number, number, number, number];
        const shares = cap(q, /has ([\d,]+) shares/);
        const m = n(answerOf(q));
        const end = p * (1 + pc(q)[0]! / 100) - d;
        expect(m * end + e - shares * d).toBeCloseTo(i, 2);
        return m;
      },
      'F31.price-after-a-bonus-issue-and-a-split': (q) => {
        const [a, o] = ratio(q);
        const price = cap(q, /sells at ₹ ([\d,]+)/);
        return (price * o * cap(q, /into shares of ₹ (\d)/)) / (10 * (a + o));
      },
      'F31.dividend-out-of-free-reserves': (q) => {
        const [c, f] = rs(q) as [number, number];
        const paid = n(answerOf(q));
        const mean = (pc(q)[0]! + pc(q)[1]! + pc(q)[2]!) / 3;
        const room = [mean - (100 * paid) / c, (c + f) / 10 - paid, f - paid - 0.15 * c];
        expect(Math.min(...room.map((x) => Math.round(x * 1e4)))).toBe(0);
        return paid;
      },
    },
  });
  financeChecks(templates, pack);
});
