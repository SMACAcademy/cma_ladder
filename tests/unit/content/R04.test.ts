import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R04.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R04';
import { answerOf, build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { am, gl, isCall } from './R04.kit';

const pos = (x: number) => Math.max(0, x);
const cells = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => ({ name: r[0]!, call: r[1] === 'Call', x: Number(r[2]!.replace(/[₹ ,]/g, '')), p: Number((r[3] ?? '0').replace(/[₹ ,]/g, '')) }));
const gain = (o: { call: boolean; x: number }, s: number) => (o.call ? s - o.x : o.x - s);
/** The share price at which a function of it is nil, by halving. */
const zero = (f: (s: number) => number, lo: number, hi: number) => {
  let [a, b] = [lo, hi];
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; }
  return (a + b) / 2;
};

describe('R04 options: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R04.which-option-is-in-the-money': (q) => {
        const sign = /is in the/.test(q.prompt.text) ? 1 : -1;
        const hits = cells(q).filter((o) => sign * gain(o, am(q)[0]!) > 0);
        expect(hits).toHaveLength(1);
        return `Option ${hits[0]!.name}`;
      },
      'R04.pair-of-options-in-the-money': (q) => {
        const sign = /are in the/.test(q.prompt.text) ? 1 : -1;
        return `Only ${cells(q).filter((o) => sign * gain(o, am(q)[0]!) > 0).map((o) => o.name).join(' and ')}`;
      },
      'R04.time-value-of-a-quote': (q) => { const [s, x, p] = am(q) as [number, number, number]; return p - pos(gain({ call: isCall(q), x }, s)); },
      'R04.quote-with-the-most-time-value': (q) => {
        const tv = cells(q).map((o) => ({ ...o, t: o.p - pos(gain(o, am(q)[0]!)) })).sort((a, b) => b.t - a.t);
        expect(tv[0]!.t).toBeGreaterThan(tv[1]!.t);
        expect(tv[3]!.t).toBeGreaterThan(0);
        return `Option ${tv[0]!.name}`;
      },
      'R04.what-early-use-throws-away': (q) => {
        const [x, , s, p] = am(q) as [number, number, number, number];
        const all = cap(q, /holds (\d+) contracts/) * cap(q, /each for (\d+) shares/);
        return p * all - gain({ call: isCall(q), x }, s) * all;
      },
      'R04.lower-limit-of-a-european-option': (q) => {
        const [s, x, one, f] = am(q) as [number, number, number, number];
        expect(one).toBe(1);
        return gain({ call: isCall(q), x: x * f }, s);
      },
      'R04.sure-gain-from-a-premium-below-its-limit': (q) => {
        const [s, x, p, , g] = am(q) as [number, number, number, number, number];
        const call = isCall(q);
        // The least of the trade over a wide range of prices at expiry.
        const ends = Array.from({ length: 300 }, (_, i) => i * 10);
        return Math.min(...ends.map((e) => (call ? (s - p) * g - e + pos(e - x) : e + pos(x - e) - (s + p) * g)));
      },
      'R04.break-even-of-one-option': (q) => {
        const [, x, p] = am(q) as [number, number, number];
        const o = { call: isCall(q), x };
        return o.call ? zero((s) => pos(gain(o, s)) - p, x, 5 * x) : zero((s) => pos(gain(o, s)) - p, 0, x);
      },
      'R04.buyers-result-at-expiry': (q) => { const [, x, p, e] = am(q) as [number, number, number, number]; return gl((pos(gain({ call: isCall(q), x }, e)) - p) * cap(q, /for (\d+) shares/)); },
      'R04.writers-result-on-several-contracts': (q) => {
        const [, x, p, e] = am(q) as [number, number, number, number];
        return gl(-(pos(gain({ call: isCall(q), x }, e)) - p) * cap(q, /writes (\d+)/) * cap(q, /each for (\d+)/));
      },
      'R04.exercise-price-behind-a-break-even': (q) => {
        const [sum, even] = am(q) as [number, number];
        const p = sum / cap(q, /for (\d+) contracts/) / cap(q, /each for (\d+)/);
        return isCall(q) ? even - p : even + p;
      },
      'R04.return-on-the-money-put-in': (q) => {
        const [, x, p, e] = am(q) as [number, number, number, number];
        const r = (100 * pos(gain({ call: isCall(q), x }, e))) / p - 100;
        return `${r < 0 ? 'Loss' : 'Gain'} of ${(Math.round(Math.abs(r) * 10) / 10).toFixed(1)}%`;
      },
      'R04.price-at-which-two-buyers-do-equally-well': (q) => {
        const [, x1, p1, x2, p2] = am(q) as [number, number, number, number, number];
        const call = isCall(q);
        return zero((s) => pos(gain({ call, x: x1 }, s)) - p1 - pos(gain({ call, x: x2 }, s)) + p2, Math.min(x1, x2), Math.max(x1, x2));
      },
      'R04.share-price-behind-a-writers-loss': (q) => {
        const [x, p, loss] = am(q) as [number, number, number];
        const each = loss / cap(q, /wrote (\d+)/) / cap(q, /each for (\d+)/);
        const o = { call: isCall(q), x };
        return zero((s) => pos(gain(o, s)) - p - each, o.call ? x : 0, o.call ? 5 * x : x);
      },
      'R04.largest-loss-with-a-protective-put': (q) => {
        const [cost, , x, p] = am(q) as [number, number, number, number];
        return -Math.min(...Array.from({ length: 200 }, (_, i) => i * 10 - cost + pos(x - i * 10) - p)) * cap(q, /bought ([\d,]+) shares/);
      },
      'R04.covered-call-at-expiry': (q) => {
        const [cost, x, c, e] = am(q) as [number, number, number, number];
        return gl((e - cost + c - pos(e - x)) * cap(q, /buys ([\d,]+) shares/));
      },
      'R04.price-from-which-a-covered-call-costs': (q) => {
        const [, , x, sum] = am(q) as [number, number, number, number];
        const c = sum / cap(q, /writes (\d+)/) / cap(q, /each for (\d+)/);
        return zero((s) => c - pos(s - x), x, 5 * x);
      },
      'R04.largest-loss-of-a-short-seller-with-a-call': (q) => {
        const [sold, x, c] = am(q) as [number, number, number];
        return -Math.min(...Array.from({ length: 300 }, (_, i) => sold - i * 10 + pos(i * 10 - x) - c)) * cap(q, /borrows ([\d,]+) shares/);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the short seller: the put on offer costs at least its inner value', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const [sold, x, , p] = am(build<McqQuestion>(templates, 'R04.largest-loss-of-a-short-seller-with-a-call', seed)) as [number, number, number, number];
      expect(p).toBeGreaterThanOrEqual(x - sold);
    }
  });

  it('results at expiry fall into all three zones: lapses, used at a loss, used at a gain', () => {
    const seen = { lapse: 0, part: 0, gain: 0 };
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'R04.buyers-result-at-expiry', seed);
      const [, x, p, e] = am(q) as [number, number, number, number];
      const pay = pos(gain({ call: isCall(q), x }, e));
      seen[pay === 0 ? 'lapse' : pay < p ? 'part' : 'gain'] += 1;
      expect(/^Gain/.test(answerOf(q))).toBe(pay > p);
    }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(30);
  });
});
