import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R05.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R05';
import { answerOf, build, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { am, gl, lakhs } from './R04.kit';

const pos = (x: number) => Math.max(0, x);
const nums = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹ ,]/g, ''))) as [number, number, number]);
const end = (q: McqQuestion) => cap(q, /At expiry the share costs ₹ ([\d,]+)/);
const lot = (q: McqQuestion) => cap(q, /contracts? of (\d+) shares/);
const r = (x: number) => `₹ ${lakhs(x)}`;
type F = (s: number) => number;
/** Prices at which a result crosses nil on a grid of half rupees. */
const crossings = (f: F, hi: number): number[] => {
  const out: number[] = [];
  for (let i = 1; i <= 2 * hi; i++) { const [a, b] = [f((i - 1) / 2), f(i / 2)]; if (Math.abs(b) < 1e-9) out.push(i / 2); else if (a * b < 0 && Math.abs(a) > 1e-9) out.push((i - 1) / 2 + a / (a - b) / 2); }
  return out;
};
const spread = (q: McqQuestion): F => {
  const [lo, , hi] = nums(q) as [[number, number, number], unknown, [number, number, number]];
  const m = /a (bull|bear) spread with (call|put)s/.exec(q.prompt.text)!;
  const [col, pay] = m[2] === 'call' ? [1 as const, (s: number, k: number) => pos(s - k)] : [2 as const, (s: number, k: number) => pos(k - s)];
  return (s) => (m[1] === 'bull' ? 1 : -1) * (pay(s, lo[0]) - lo[col] - pay(s, hi[0]) + hi[col]);
};
const swing = (q: McqQuestion, name = /\ba (straddle|strangle|strip|strap)\b/.exec(q.prompt.text)![1]!): F => {
  const [lo, mid, hi] = nums(q) as [[number, number, number], [number, number, number], [number, number, number]];
  const [nc, np] = name === 'strip' ? [1, 2] : name === 'strap' ? [2, 1] : [1, 1];
  const [c, p] = name === 'strangle' ? [hi, lo] : [mid, mid];
  return (s) => nc * (pos(s - c[0]) - c[1]) + np * (pos(p[0] - s) - p[2]);
};
const fly = (q: McqQuestion): F => { const t = nums(q); return (s) => [1, -2, 1].reduce((x, w, i) => x + w * (pos(s - t[i]![0]) - t[i]![1]), 0); };
const collar = (q: McqQuestion): F => { const [lo, , hi] = nums(q); return (s) => s - am(q)[0]! + pos(lo![0] - s) - lo![2] - pos(s - hi![0]) + hi![1]; };

describe('R05 option strategies: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R05.paid-or-received-at-the-start': (q) => {
        const col = /contract of calls/.test(q.prompt.text) ? 1 : 2;
        const [, b, w] = am(q) as [number, number, number];
        const p = (k: number) => nums(q).find((x) => x[0] === k)![col];
        const x = (p(w) - p(b)) * cap(q, /for (\d+) shares/);
        return `${x < 0 ? 'Pays' : 'Gets'} ${r(Math.abs(x))}`;
      },
      'R05.result-of-a-straddle-or-strangle': (q) => gl(swing(q)(end(q)) * lot(q)),
      'R05.break-even-of-a-straddle-or-strangle': (q) => crossings(swing(q), 1500)[/higher of/.test(q.prompt.text) ? 1 : 0]!,
      'R05.break-even-of-a-strip-or-strap': (q) => r(crossings(swing(q), 1800)[/higher of/.test(q.prompt.text) ? 1 : 0]!),
      'R05.result-of-a-strip-or-strap': (q) => gl(swing(q)(end(q)) * lot(q)),
      'R05.move-that-a-strangle-needs': (q) => { const c = crossings(swing(q), 1500); const s = am(q)[0]!; return / to rise from /.test(q.prompt.text) ? (100 * (c[1]! - s)) / s : (100 * (s - c[0]!)) / s; },
      'R05.prices-at-which-the-writer-gains': (q) => { const c = crossings(swing(q), 1500); return `Between ${r(c[0]!)} and ${r(c[1]!)}`; },
      'R05.average-result-with-given-chances': (q) => {
        const cases = [...q.prompt.text.matchAll(/- ₹ ([\d,]+) with a chance of (\d+)%/g)].map((m) => [Number(m[1]!.replace(/,/g, '')), Number(m[2])] as const);
        expect(cases.reduce((s, c) => s + c[1], 0)).toBe(100);
        return gl(Math.round(cases.reduce((s, [e, p]) => s + p * swing(q)(e), 0) * lot(q)) / 100);
      },
      'R05.from-where-a-second-option-pays': (q) => {
        const [k, c, p] = nums(q)[0]!;
        const one: F = (s) => pos(s - k) - c + pos(k - s) - p;
        const three: F = / buys a strap /.test(q.prompt.text) ? (s) => one(s) + pos(s - k) - c : (s) => one(s) + pos(k - s) - p;
        return crossings((s) => three(s) - one(s), 1500)[0]!;
      },
      'R05.result-of-a-bull-spread': (q) => gl(spread(q)(end(q)) * lot(q)),
      'R05.result-of-a-bear-spread': (q) => gl(spread(q)(end(q)) * lot(q)),
      'R05.largest-gain-or-loss-of-a-spread': (q) => { const v = [spread(q)(0), spread(q)(9000)]; return (/possible gain/.test(q.prompt.text) ? Math.max(...v) : -Math.min(...v)) * lot(q); },
      'R05.break-even-of-a-spread': (q) => crossings(spread(q), 1500)[0]!,
      'R05.premium-behind-a-spread': (q) => {
        const [, gain, loss, p] = am(q) as [number, number, number, number];
        // Calls: both lapse at nil, the net cost is the loss. Puts: both lapse high up, the net sum is the gain.
        return p + (/spread with calls/.test(q.prompt.text) ? loss : gain) / lot(q);
      },
      'R05.result-of-a-butterfly': (q) => gl(fly(q)(end(q)) * lot(q)),
      'R05.prices-at-which-a-butterfly-gains': (q) => { const c = crossings(fly(q), 1500); return `Between ${r(c[0]!)} and ${r(c[1]!)}`; },
      'R05.result-with-a-collar': (q) => gl(collar(q)(end(q)) * cap(q, /holds (\d+) shares/)),
      'R05.lowest-and-highest-worth-with-a-collar': (q) => { const s = am(q)[0]!; return `${r(s + collar(q)(0))} at least, ${r(s + collar(q)(9000))} at most`; },
      'R05.sure-gain-from-a-box-spread': (q) => {
        const [lo, , hi] = nums(q) as [[number, number, number], unknown, [number, number, number]];
        const f = cap(q, /is worth ₹ ([\d.]+\d) today/);
        const pays = [0, lo[0], (lo[0] + hi[0]) / 2, hi[0], 5000].map((s) => pos(s - lo[0]) - pos(s - hi[0]) + pos(hi[0] - s) - pos(lo[0] - s));
        expect(new Set(pays).size).toBe(1);
        return Math.abs(pays[0]! * f - (lo[1] - hi[1] + hi[2] - lo[2]));
      },
      'R05.best-of-four-at-a-forecast-price': (q) => {
        const e = cap(q, /share to cost ₹ ([\d,]+) at expiry/);
        const [lo, , hi] = nums(q) as [[number, number, number], unknown, [number, number, number]];
        const value = (name: string): number => {
          const m = /^(Bull|Bear) spread with (call|put)s/.exec(name);
          if (m) { const [col, pay] = m[2] === 'call' ? [1 as const, (k: number) => pos(e - k)] : [2 as const, (k: number) => pos(k - e)]; return (m[1] === 'Bull' ? 1 : -1) * (pay(lo[0]) - lo[col] - pay(hi[0]) + hi[col]); }
          return name.startsWith('Butterfly') ? fly(q)(e) : swing(q, name.toLowerCase())(e);
        };
        return q.options.map((o) => o.text).sort((a, b) => value(b) - value(a))[0]!;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a box is bought when it is too cheap and sold when it is too dear', () => {
    const seen = { buying: 0, selling: 0 };
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'R05.sure-gain-from-a-box-spread', seed);
      seen[/by (buying|selling) both/.exec(q.explanation)![1] as 'buying'] += 1;
      expect(Number(answerOf(q).replace(/[₹ ,]/g, ''))).toBeGreaterThan(1.4);
    }
    expect(Math.min(seen.buying, seen.selling)).toBeGreaterThan(60);
  });

  it('the choice of four describes every name on which books differ or that has free legs', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'R05.best-of-four-at-a-forecast-price', seed);
      const names = q.options.map((o) => o.text).join(' ');
      const said = q.conventions.join(' ');
      for (const name of ['strangle', 'butterfly', 'strip', 'strap']) if (new RegExp(name, 'i').test(names)) expect(said).toMatch(new RegExp(name, 'i'));
    }
  });

  it('the quotes leave no sure gain in a butterfly or in a spread', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'R05.result-of-a-butterfly', seed);
      const [a, b, c] = nums(q) as [[number, number, number], [number, number, number], [number, number, number]];
      const gap = b[0] - a[0];
      for (const i of [1, 2] as const) { expect(a[i] + c[i]).toBeGreaterThan(2 * b[i]); expect(Math.abs(a[i] - b[i])).toBeLessThan(gap); expect(Math.abs(b[i] - c[i])).toBeLessThan(gap); }
    }
  });
});
