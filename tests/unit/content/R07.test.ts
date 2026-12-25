import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R07';
import { build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { am, gl, lakhs, left, rd } from './R04.kit';

const text = (q: McqQuestion) => q.prompt.text;
const whole = (s: string) => Number(s.replace(/,/g, ''));
const signed = (q: McqQuestion, re: RegExp) => { const m = re.exec(text(q))!; return (m[1] === '−' ? -1 : 1) * whole(m[2]!); };
const isCall = (q: McqQuestion) => /European call/.test(text(q));
/** Printed rows of a table of areas; each is compared with an area found by adding up the curve. */
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => {
  const [z, n] = r.map(Number) as [number, number];
  expect(Math.abs((/from the middle/.test(q.prompt.tables![0]!.caption!) ? 0.5 : 0) + n - left(z))).toBeLessThan(0.00006);
  return [z, n] as const;
});
const area = (q: McqQuestion, z: number, straight = false) => {
  const t = rows(q);
  const x = straight ? Math.abs(z) : rd(Math.abs(z), 2);
  let n = t.find((r) => Math.abs(r[0] - x) < 1e-9)?.[1];
  if (n === undefined) { const i = t.findIndex((r) => r[0] > x); const [a, b] = [t[i - 1]!, t[i]!]; expect(b[0] - a[0]).toBeCloseTo(0.01, 9); n = rd(a[1] + ((x - a[0]) / 0.01) * (b[1] - a[1]), 4); }
  return z < 0 ? 1 - n : n;
};
const market = (q: McqQuestion) => {
  const t = text(q);
  const ln = signed(q, /\) = (−?)(\d\.\d{4})/);
  const [s, k] = [cap(q, /costs ₹ ([\d,]+)/), cap(q, /exercise price of ₹ ([\d,]+)/)];
  const top = /ln\(([\d.,]+) ÷ ([\d,]+)\)/.exec(t)!;
  expect(ln).toBeCloseTo(Math.log(whole(top[1]!) / whole(top[2]!)), 4);
  const years = cap(q, /ends in (\d+) months/) / 12;
  const root = years === 1 ? 1 : cap(q, /√[\d.]+ = (\d\.\d{4})/);
  expect(root).toBeCloseTo(Math.sqrt(years), 4);
  const [r, v] = [cap(q, /risk-free rate (\d+)%/) / 100, cap(q, /volatility is (\d+)%/) / 100];
  const y = /dividend yield of/.test(t) ? cap(q, /dividend yield of (\d+)%/) / 100 : 0;
  const sd = rd(v * root, 4);
  const d1 = rd(rd(ln + rd((r - y + (v * v) / 2) * years, 4), 4) / sd, 4);
  return { s, k, years, r, v, d1, d2: rd(d1 - sd, 4), base: whole(top[1]!), f: () => { const f = cap(q, /due in \d+ months is worth ₹ (0\.\d+) today/); expect(f).toBeCloseTo(Math.exp(-r * years), 4); return f; } };
};
const call = (s: number, x: number, n1: number, n2: number) => s * n1 - x * n2;
const put = (s: number, x: number, n1: number, n2: number) => call(s, x, n1, n2) + x - s;
const given = (q: McqQuestion) => ({ s: am(q)[0]!, k: am(q)[1]!, f: cap(q, /is worth ₹ (0\.\d+) today/), n1: cap(q, /N\(d1\) = (0\.\d+)/), n2: cap(q, /N\(d2\) = (0\.\d+)/) });
const z4 = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(4)}`;

describe('R07 Black-Scholes and the Greeks: templates', () => {
  templateSuite(templates, {
    atLeast: 28,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R07.d1-of-an-option': (q) => z4(market(q).d1),
      'R07.d1-with-a-dividend-yield': (q) => z4(market(q).d1),
      'R07.d2-from-d1': (q) => z4(rd(signed(q, /d1 is (−?)(\d\.\d+)/) - rd((cap(q, /share is (\d+)%/) / 100) * cap(q, /square root of [\d.]+ is (\d\.\d+)/), 4), 4)),
      'R07.area-for-a-negative-d': (q) => { rows(q); return left(signed(q, /is (−?)(\d\.\d+)\. The/)).toFixed(4); },
      'R07.area-between-two-rows': (q) => rd(area(q, signed(q, /is (−?)(\d\.\d{4})\./), true), 4).toFixed(4),
      'R07.risk-neutral-chance-of-use': (q) => { const n = area(q, market(q).d2); return `${(100 * (isCall(q) ? n : 1 - n)).toFixed(2)}%`; },
      'R07.call-from-given-areas': (q) => { const g = given(q); return call(g.s, g.k * g.f, g.n1, g.n2); },
      'R07.put-from-given-areas': (q) => { const g = given(q); return put(g.s, g.k * g.f, g.n1, g.n2); },
      'R07.call-with-the-table': (q) => { const m = market(q); return call(m.s, m.k * m.f(), area(q, m.d1), area(q, m.d2)); },
      'R07.put-between-the-rows': (q) => { const m = market(q); return put(m.s, m.k * m.f(), area(q, m.d1, true), area(q, m.d2, true)); },
      'R07.share-price-without-its-dividends': (q) => {
        const t = text(q);
        const [a, b, end] = [cap(q, /in (\d+) months? and one/), cap(q, /in (\d+) months\. ₹ 1/), cap(q, /ends in (\d+) months/)];
        const f = /worth ₹ (0\.\d+) and ₹ (0\.\d+) today/.exec(t)!;
        expect(end).not.toBe(b);
        return am(q)[0]! - (a < end ? am(q)[1]! * Number(f[1]) : 0) - (b < end ? am(q)[2]! * Number(f[2]) : 0);
      },
      'R07.option-with-a-dividend-yield': (q) => {
        const [s, k] = am(q) as [number, number];
        const [g, f, n1, n2] = [cap(q, /yield is (0\.\d+),/), cap(q, /rate is (0\.\d+)\./), cap(q, /N\(d1\) = (0\.\d+)/), cap(q, /N\(d2\) = (0\.\d+)/)];
        const years = cap(q, /ends in (\d+) months/) / 12;
        expect(g).toBeCloseTo(Math.exp((-cap(q, /dividend yield of (\d+)%/) / 100) * years), 4);
        return (isCall(q) ? call : put)(s * g, k * f, n1, n2);
      },
      'R07.call-on-a-share-with-a-dividend': (q) => {
        const m = market(q);
        const s = rd(m.s - am(q)[1]! * cap(q, /due then is worth ₹ (0\.\d+) today/), 2);
        expect(m.base).toBeCloseTo(s, 9);
        return call(s, m.k * m.f(), area(q, m.d1), area(q, m.d2));
      },
      'R07.implied-volatility-between-two-values': (q) => {
        const [x, a, b] = am(q) as [number, number, number];
        const [l, h] = [cap(q, /volatility of (\d+)%/), cap(q, /with (\d+)% it/)];
        expect(a < x && x < b).toBe(true);
        return `${rd(l + ((h - l) * (x - a)) / (b - a), 1).toFixed(1)}%`;
      },
      'R07.shares-that-cover-options': (q) => {
        const t = text(q);
        const delta = signed(q, /delta of one (?:call|put) is (−?)(0\.\d+)/);
        const lose = (/has written/.test(t) ? -1 : 1) * delta * cap(q, /(\d+) contracts/) * cap(q, /for (\d+) shares/);
        return `${lose < 0 ? 'Buy' : 'Sell short'} ${lakhs(Math.round(Math.abs(lose)))} shares`;
      },
      'R07.contracts-that-cover-a-holding': (q) => `${Math.round(cap(q, /holds ([\d,]+) shares/) / cap(q, /is −?(0\.\d+)\. One/) / cap(q, /contract is for (\d+)/))} contracts`,
      'R07.shares-to-trade-after-a-move': (q) => {
        const [s, step] = am(q) as [number, number];
        return Math.round(cap(q, /written ([\d,]+) calls/) * cap(q, /gamma (0\.\d+)/) * step) * (s + (/share rises/.test(text(q)) ? step : -step));
      },
      'R07.result-of-a-delta-hedge': (q) => {
        const [s0, c0, s1, c1] = am(q) as [number, number, number, number];
        const n = cap(q, /has (?:written|bought) ([\d,]+) calls/);
        const bank = n * cap(q, /delta of (0\.\d+)/) * (s1 - s0) - n * (c1 - c0);
        return gl(rd(/has written/.test(text(q)) ? bank : -bank, 2));
      },
      'R07.new-value-with-delta-and-gamma': (q) => {
        const move = (/share rises/.test(text(q)) ? 1 : -1) * am(q)[1]!;
        const d = signed(q, /delta is (−?)(0\.\d+)/);
        // Average of old and new delta over the move.
        return am(q)[0]! + ((d + d + cap(q, /gamma (0\.\d+)/) * move) / 2) * move;
      },
      'R07.value-lost-with-the-days': (q) => (am(q)[0]! * cap(q, /in (\d+) days/) * cap(q, /holds (\d+) contracts/) * cap(q, /for (\d+) shares/)) / 365,
      'R07.small-move-on-a-mixed-position': (q) => {
        const t = text(q);
        const part = (kind: string) => { const m = new RegExp(`has (bought|written) ([\\d,]+) ${kind} with a delta of (−?)(0\\.\\d+)`).exec(t)!; return (m[1] === 'bought' ? 1 : -1) * whole(m[2]!) * (m[3] === '−' ? -1 : 1) * Number(m[4]); };
        return gl(rd((cap(q, /holds ([\d,]+) shares/) + part('calls') + part('puts')) * am(q)[0]! * (/share rises/.test(t) ? 1 : -1), 2));
      },
      'R07.new-value-with-four-greeks': (q) => {
        const t = text(q);
        const [d, th, v, r] = q.prompt.tables![0]!.rows.map((x) => (x[2]!.startsWith('−') ? -1 : 1) * Number(x[2]!.replace('−', ''))) as [number, number, number, number];
        const by = (name: string) => { const m = new RegExp(`${name} goes (up|down) by ([\\d.]+)`).exec(t)!; return (m[1] === 'up' ? 1 : -1) * Number(m[2]); };
        return am(q)[0]! + d * am(q)[1]! * (/share rises/.test(t) ? 1 : -1) + th * cap(q, /next (\d+) days/) + v * by('volatility') + r * by('rate');
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a learner with a finer table still finds the printed answer nearest to the exact value', () => {
    for (const id of ['R07.call-with-the-table', 'R07.call-on-a-share-with-a-dividend', 'R07.put-between-the-rows']) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const m = market(q);
        const sd = m.v * Math.sqrt(m.years);
        const d1 = (Math.log(m.base / m.k) + (m.r + (m.v * m.v) / 2) * m.years) / sd;
        const exact = (isCall(q) ? call : put)(m.base, m.k * Math.exp(-m.r * m.years), left(d1), left(d1 - sd));
        const near = q.options.map((o) => ({ id: o.id, off: Math.abs(Number(o.text.replace(/[₹ ,]/g, '')) - exact) })).sort((a, b) => a.off - b.off);
        expect(near[0]!.id).toBe(q.answer);
      }
    }
  });

  it('a hedged writer loses and a hedged holder gains, and both sides occur', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'R07.result-of-a-delta-hedge', seed);
      const a = q.options.find((o) => o.id === q.answer)!.text;
      seen.add(a.slice(0, 4));
      expect(a.startsWith(/has written/.test(text(q)) ? 'Loss' : 'Gain')).toBe(true);
    }
    expect(seen.size).toBe(2);
  });
});
