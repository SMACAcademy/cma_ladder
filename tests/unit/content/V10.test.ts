import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V10.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V10';
import { answerOf, build, cap, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { lk, sizeChecks, sn, waysOut, words2 } from './V10.kit';

/** The right is copied by `h` of the plant and a loan: no chances are needed for this. */
function copied(v: number, good: number, bad: number, rate: number, payGood: number, payBad: number): number {
  const h = (payGood - payBad) / (good - bad);
  return h * v + (payBad - h * bad) / (1 + rate);
}
const riskFree = (q: McqQuestion) => cap(q, /risk-free rate is ([\d.]+)%/) / 100;
const pos = (x: number) => Math.max(0, x);
/** The normal area by small steps of the curve. */
function left(z: number): number {
  let s = 0;
  const m = 4000;
  for (let i = 0; i < m; i++) s += Math.exp(-((((i + 0.5) * z) / m) ** 2) / 2);
  return 0.5 + (s * z) / m / Math.sqrt(2 * Math.PI);
}
const r = (x: number, dp: number) => Math.round((x + Number.EPSILON) * 10 ** dp) / 10 ** dp;

describe('V10 real options: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V10.npv-with-the-right': (q) => { const [a, f, w] = lk(q) as [number, number, number]; return a + w - f; },
      'V10.go-ahead-with-or-without-the-right': (q) => {
        const [pv, out, fee, right] = lk(q) as [number, number, number, number];
        const alone = pv - out;
        const both = alone + right - fee;
        const p = (x: number) => `${x < 0 ? '−' : ''}₹ ${Number.isInteger(x) ? Math.abs(x) : Math.abs(x).toFixed(2)} lakh`;
        if (alone <= 0 && both <= 0) return 'Give up the plan, worth nil';
        return right > fee ? `Go ahead and pay for the right, worth ${p(both)}` : `Go ahead without the right, worth ${p(alone)}`;
      },
      'V10.risk-neutral-chance': (q) => {
        const [v, g, b] = lk(q) as [number, number, number];
        // The chance at which the plant earns the risk-free rate, by halving.
        let [lo, hi] = [0, 1];
        for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (m * g + (1 - m) * b < v * (1 + riskFree(q))) lo = m; else hi = m; }
        return 100 * lo;
      },
      'V10.right-to-grow-in-a-year': (q) => {
        const [v, g, b, cost] = lk(q) as [number, number, number, number];
        const s = cap(q, /at that time by ([\d.]+)%/) / 100;
        return copied(v, g, b, riskFree(q), pos(s * g - cost), pos(s * b - cost));
      },
      'V10.right-to-sell-in-a-year': (q) => {
        const [v, g, b, x] = lk(q) as [number, number, number, number];
        return copied(v, g, b, riskFree(q), pos(x - g), pos(x - b));
      },
      'V10.right-to-shrink-in-a-year': (q) => {
        const [v, g, b, x] = lk(q) as [number, number, number, number];
        const s = cap(q, /at that time by ([\d.]+)%/) / 100;
        return copied(v, g, b, riskFree(q), pos(x - s * g), pos(x - s * b));
      },
      'V10.right-to-sell-in-two-years': (q) => {
        const [v, x] = lk(q) as [number, number];
        const [u, d] = [cap(q, /rise to ([\d.]+\d) times/), cap(q, /fall to ([\d.]+\d) times/)];
        const rf = riskFree(q);
        const after = (w: number) => copied(w, w * u, w * d, rf, pos(x - w * u), pos(x - w * d));
        return copied(v, v * u, v * d, rf, after(v * u), after(v * d));
      },
      'V10.sell-now-or-keep-a-year-more': (q) => {
        const [v, g, b, x] = lk(q) as [number, number, number, number];
        const keep = copied(v, g, b, riskFree(q), Math.max(g, x), Math.max(b, x));
        return x > keep ? `Sell now: going on is worth only ${words2(keep)}` : `Go on: this is worth ${words2(keep)}, more than the price`;
      },
      'V10.npv-with-the-best-way-in-each-case': (q) => {
        const [out, v, g, b, cost, x] = lk(q) as [number, number, number, number, number, number];
        const s = 1 + cap(q, /raise the worth by ([\d.]+)%/) / 100;
        return copied(v, g, b, riskFree(q), Math.max(g, s * g - cost, x), Math.max(b, s * b - cost, x)) - out;
      },
      'V10.worth-of-a-plan-that-can-wait': (q) => {
        const [cost, v, g, b] = lk(q) as [number, number, number, number];
        return copied(v, g, b, riskFree(q), pos(g - cost), pos(b - cost));
      },
      'V10.what-the-right-to-wait-adds': (q) => { const [out, pv, w] = lk(q) as [number, number, number]; return w - pos(pv - out); },
      'V10.build-now-or-hold-the-right': (q) => {
        const [cost, v, lost, rest, g, b] = lk(q) as [number, number, number, number, number, number];
        expect(rest + lost).toBeCloseTo(v, 9);
        const wait = copied(rest, g, b, riskFree(q), pos(g - cost), pos(b - cost));
        return v - cost > wait ? `Build now, worth ${words2(v - cost)}` : `Wait a year, worth ${words2(wait)}`;
      },
      'V10.second-stage-from-given-areas': (q) => {
        const [x, s] = lk(q) as [number, number];
        const [n1, n2, f] = [cap(q, /N\(d1\) = ([\d.]+)/), cap(q, /N\(d2\) = ([\d.]+)/), cap(q, /is worth ₹ ([\d.]+) today/)];
        return s * n1 - x * f * n2;
      },
      'V10.d1-of-a-later-stage': (q) => {
        const [x, s] = lk(q) as [number, number];
        const [t, v] = [cap(q, /end of year (\d)/), cap(q, /yearly return is (\d+)%/) / 100];
        const d2 = (Math.log(s / x) + (riskFree(q) - (v * v) / 2) * t) / (v * Math.sqrt(t));
        return d2 + v * Math.sqrt(t);
      },
      'V10.promise-to-buy-by-the-formula': (q) => {
        const [s, x] = lk(q) as [number, number];
        const m = /d1 = (−?[\d.]+\d) and d2 = (−?[\d.]+\d)\./.exec(q.prompt.text)!;
        const [n1, n2] = [m[1]!, m[2]!].map((z) => r(left(sn(z)), 4)) as [number, number];
        const f = cap(q, /is worth ₹ ([\d.]+) today/);
        // Put = call − S + present value of X.
        return s * n1 - x * f * n2 - s + x * f;
      },
      'V10.plan-in-two-stages-by-the-formula': (q) => {
        const [npv, x, s] = lk(q) as [number, number, number];
        const [t, v, rf] = [cap(q, /end of year (\d)/), cap(q, /deviation of (\d+)%/) / 100, riskFree(q)];
        const d1 = r((Math.log(s / x) + (rf + (v * v) / 2) * t) / (v * Math.sqrt(t)), 2);
        const d2 = r(d1 - v * Math.sqrt(t), 2);
        const f = r(Math.exp(-rf * t), 4);
        expect(cap(q, /is worth ₹ ([\d.]+) today/)).toBeCloseTo(f, 9);
        for (const z of [d1, d2]) expect(q.prompt.tables![0]!.rows.some((c) => Math.abs(sn(c[0]) - z) < 1e-9 && Math.abs(Number(c[1]) - r(left(z), 4)) < 1.01e-4), `${q.id} ${z}`).toBe(true);
        const area = (z: number) => Number(q.prompt.tables![0]!.rows.find((c) => Math.abs(sn(c[0]) - z) < 1e-9)![1]);
        return npv + s * area(d1) - x * f * area(d2);
      },
    },
  });
  intermediateChecks(templates, pack);
  sizeChecks(templates, 13);
  waysOut(templates, 'V10.go-ahead-with-or-without-the-right', ['Go ahead and pay', 'Go ahead without', 'Give up']);
  waysOut(templates, 'V10.sell-now-or-keep-a-year-more', ['Sell now', 'Go on'], 0.3);
  waysOut(templates, 'V10.build-now-or-hold-the-right', ['Build now', 'Wait a year'], 0.3);

  it('a slip says what was really done: a gain is added, a loss is added, or a gain is dropped', () => {
    const seen = { gain: 0, loss: 0 };
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V10.worth-of-a-plan-that-can-wait', seed);
      const [cost, now] = lk(q) as [number, number];
      const slip = q.errors.find((e) => /^Added the (NPV|loss)/.test(e.mistake));
      if (slip === undefined) continue;
      expect(slip.mistake.includes('NPV of building now'), q.id).toBe(now > cost);
      expect(sn(q.options.find((o) => o.id === slip.value)!.text) - sn(answerOf(q))).toBeCloseTo(Math.abs(now - cost), 1);
      seen[now > cost ? 'gain' : 'loss'] += 1;
    }
    expect(Math.min(seen.gain, seen.loss)).toBeGreaterThan(5);
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V10.go-ahead-with-or-without-the-right', seed);
      const [pv, outlay] = lk(q) as [number, number];
      const slip = q.errors.find((e) => e.mistake === 'Dropped a plan that gains.' || e.mistake === 'Looked at the static NPV only.');
      if (slip) expect(slip.mistake.startsWith('Dropped'), q.id).toBe(pv > outlay);
    }
  });

  it('the board’s forecast is never the risk-neutral chance', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V10.risk-neutral-chance', seed);
      expect(Math.abs(pc(q)[0]! - sn(answerOf(q)))).toBeGreaterThan(5);
    }
  });
});
