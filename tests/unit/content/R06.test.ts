import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R06.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R06';
import { build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { am, isCall, lakhs } from './R04.kit';

const pos = (x: number) => Math.max(0, x);
interface M { u: number; d: number; g: number }
const moves = (q: McqQuestion): M => ({ u: 1 + cap(q, /rise by ([\d.]+)%/) / 100, d: 1 - cap(q, /fall by ([\d.]+)%/) / 100, g: 1 + (cap(q, /risk-free rate is ([\d.]+)%/) || 0) / 100 });
/** Solves shares and money of the copy as two equations, without any chance. */
const copy = (s: number, { u, d, g }: M, a: number, b: number) => {
  const n = (a - b) / (s * u - s * d);
  const money = (b - n * s * d) / g;
  return { n, money, v: n * s + money };
};
/** Values an option by copying it at each point of the tree. */
const back = (s: number, m: M, n: number, pay: (x: number) => number, early = false): number => {
  if (n === 0) return pos(pay(s));
  const kept = copy(s, m, back(s * m.u, m, n - 1, pay, early), back(s * m.d, m, n - 1, pay, early)).v;
  return early ? Math.max(kept, pay(s)) : kept;
};
const pay = (q: McqQuestion, k: number) => (x: number) => (isCall(q) ? x - k : k - x);
const put = (k: number) => (x: number) => k - x;
const wantsCall = (q: McqQuestion) => /should a European call/.test(q.prompt.text);
const nettoday = (q: McqQuestion) => { const [s, k, c, p] = am(q) as [number, number, number, number]; return { s, k, c, p }; };

describe('R06 parity and trees: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'R06.worth-of-a-basket-at-expiry': (q) => {
        const k = cap(q, /exercise price of ₹ ([\d,]+)/);
        const e = cap(q, /last day the share costs ₹ ([\d,]+)/);
        return /one European call/.test(q.prompt.text) ? k + pos(e - k) : e + pos(k - e);
      },
      'R06.other-option-by-yearly-parity': (q) => {
        const [s, k, x] = am(q) as [number, number, number];
        const pv = k / (1 + cap(q, /rate is (\d+)% a year/) / 100);
        return wantsCall(q) ? x + s - pv : x - s + pv;
      },
      'R06.other-option-by-continuous-parity': (q) => {
        const [s, k, x] = am(q) as [number, number, number];
        const f = cap(q, /is worth ₹ (0\.\d+) today/);
        expect(f).toBeCloseTo(Math.exp((-cap(q, /rate is (\d+)% a year/) / 100) * (cap(q, /ends in (\d+) months/) / 12)), 4);
        return wantsCall(q) ? x + s - k * f : x - s + k * f;
      },
      'R06.parity-with-a-dividend': (q) => {
        const [s, d, k, x] = am(q) as [number, number, number, number];
        const [fd, f] = [cap(q, /is worth ₹ (0\.\d+) today/), cap(q, /months ₹ (0\.\d+)\./)];
        expect(fd).toBeGreaterThan(f);
        return wantsCall(q) ? x + s - d * fd - k * f : x - s + d * fd + k * f;
      },
      'R06.rate-hidden-in-four-prices': (q) => { const { s, k, c, p } = nettoday(q); return (100 * k) / (s + p - c) - 100; },
      'R06.trade-that-uses-a-broken-parity': (q) => {
        const { s, k, c, p } = nettoday(q);
        const f = cap(q, /is worth ₹ (0\.\d+) today/);
        // Each trade as signs of share, put, call; the one with money left today and nothing due later is right.
        const left = q.options.filter((o) => {
          const t = o.text.toLowerCase();
          const sh = /buy the share/.test(t) ? 1 : -1;
          const pu = /write the put/.test(t) ? -1 : 1;
          const ca = /write the call/.test(t) ? -1 : 1;
          const due = [0, k, 3 * k].map((e) => sh * e + pu * pos(k - e) + ca * pos(e - k));
          return new Set(due).size === 1 && due[0]! * f - (sh * s + pu * p + ca * c) > 0;
        });
        expect(left).toHaveLength(1);
        return left[0]!.text;
      },
      'R06.arbitrage-gain-on-the-last-day': (q) => { const { s, k, c, p } = nettoday(q); return Math.abs((s + p - c) * cap(q, /becomes ₹ (1\.\d+) in/) - k) * cap(q, /for (\d+) shares/); },
      'R06.shares-that-copy-an-option': (q) => { const [s, k] = am(q) as [number, number]; const m = moves(q); const f = pay(q, k); return Math.abs(copy(s, m, pos(f(s * m.u)), pos(f(s * m.d))).n); },
      'R06.loan-in-the-copy-of-a-call': (q) => { const [s, k] = am(q) as [number, number]; const m = moves(q); const c = copy(s, m, pos(s * m.u - k), pos(s * m.d - k)); expect(c.n).toBeCloseTo(cap(q, /buying (0\.\d+) shares/), 9); return -c.money; },
      'R06.gain-from-a-call-off-its-tree': (q) => { const [s, k, x] = am(q) as [number, number, number]; const m = moves(q); return Math.abs(x - back(s, m, 1, (e) => e - k)) * m.g * cap(q, /contract for (\d+) shares/); },
      'R06.risk-neutral-chance-of-a-rise': (q) => { const { u, d, g } = moves(q); const p = (g - d) / (u - d); expect(p * u + (1 - p) * d).toBeCloseTo(g, 9); return p; },
      'R06.option-over-one-period': (q) => { const [s, k] = am(q) as [number, number]; return back(s, moves(q), 1, pay(q, k)); },
      'R06.share-price-after-two-periods': (q) => { const t = q.prompt.text; const { u, d } = { u: 1 + cap(q, /rise by ([\d.]+)%/) / 100, d: 1 - cap(q, /fall by ([\d.]+)%/) / 100 }; return am(q)[0]! * (/two rises\?/.test(t) ? u * u : /two falls\?/.test(t) ? d * d : u * d); },
      'R06.risk-neutral-chance-of-use': (q) => {
        const [s, k] = am(q) as [number, number];
        const m = moves(q);
        // A right that pays one rupee if the option is used, brought forward again.
        const one = (x: number, n: number): number => (n === 0 ? (pay(q, k)(x) > 0 ? 1 : 0) : copy(x, m, one(x * m.u, n - 1), one(x * m.d, n - 1)).v);
        return 100 * one(s, 2) * m.g ** 2;
      },
      'R06.option-over-two-periods': (q) => { const [s, k] = am(q) as [number, number]; return back(s, moves(q), 2, pay(q, k)); },
      'R06.american-put-over-two-periods': (q) => { const [s, k] = am(q) as [number, number]; return back(s, moves(q), 2, put(k), true); },
      'R06.what-the-right-to-early-use-is-worth': (q) => { const [s, k] = am(q) as [number, number]; return back(s, moves(q), 2, put(k), true) - back(s, moves(q), 2, put(k)); },
      'R06.option-from-two-prices-and-a-yearly-rate': (q) => {
        const [s, hi, lo, k] = am(q) as [number, number, number, number];
        const t = /In six months/.test(q.prompt.text) ? 0.5 : 0.25;
        const r = cap(q, /risk-free rate is (\d+)% a year/) / 100;
        const simple = /simple interest/.test(q.prompt.text);
        const g = simple ? 1 + r * t : cap(q, /grows to ₹ (1\.\d+) in/);
        if (!simple) expect(g).toBeCloseTo(Math.exp(r * t), 4);
        expect(lo < s * g && s * g < hi).toBe(true);
        return copy(s, { u: hi / s, d: lo / s, g }, pos(pay(q, k)(hi)), pos(pay(q, k)(lo))).v;
      },
      'R06.calls-that-cover-a-holding-for-one-move': (q) => {
        const [, hi, lo, k] = am(q) as [number, number, number, number];
        const held = cap(q, /holds ([\d,]+) shares/);
        const n = (held * (hi - lo)) / (pos(hi - k) - pos(lo - k));
        expect(held * hi - n * pos(hi - k)).toBeCloseTo(held * lo - n * pos(lo - k), 6);
        return `${lakhs(n)} calls`;
      },
      'R06.use-the-put-now-or-keep-it': (q) => {
        const [s, k] = am(q) as [number, number];
        const keep = back(s, moves(q), 1, put(k));
        const right = q.options.filter((o) => (/^Use/.test(o.text) ? k - s > keep : k - s < keep) && Math.abs(Number(/₹ ([\d.]+)$/.exec(o.text)![1]) - keep) < 0.006);
        expect(right).toHaveLength(1);
        return right[0]!.text;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('quotes are whole premiums above the lower limit, and every tree has a chance between nil and one', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const { s, k, c, p } = nettoday(build<McqQuestion>(templates, 'R06.arbitrage-gain-on-the-last-day', seed));
      expect([s, k, c, p].every(Number.isInteger)).toBe(true);
      const { u, d, g } = moves(build<McqQuestion>(templates, 'R06.option-over-two-periods', seed));
      expect(d < g && g < u).toBe(true);
    }
  });
});
