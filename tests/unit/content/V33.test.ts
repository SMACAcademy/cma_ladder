import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V33.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/V/V33';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const s = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[^\d.-]/g, ''));
const rows = (q: Question) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(s));
const d = (q: Question, re: RegExp) => s(re.exec(q.prompt.text)![1]);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Weights of the best portfolio by trying a fine grid is too slow for 300 seeds, so every set of shares is tried. */
function best(xs: { r: number; b: number; o: number }[], f: number, vm: number): { c: number; w: number[] } {
  let top = { q: -1, c: 0, w: [] as number[] };
  for (let m = 1; m < 2 ** xs.length; m++) {
    const on = xs.filter((_, i) => (m >> i) & 1);
    const c = (vm * sum(on.map((x) => ((x.r - f) * x.b) / x.o))) / (1 + vm * sum(on.map((x) => x.b ** 2 / x.o)));
    const z = xs.map((x, i) => ((m >> i) & 1 ? (x.r - f - c * x.b) / x.o : 0));
    if (z.some((v) => v < 0) || sum(z) <= 0) continue;
    const w = z.map((v) => v / sum(z));
    const q = sum(w.map((v, i) => v * (xs[i]!.r - f))) / Math.sqrt(sum(w.map((v, i) => v * xs[i]!.b)) ** 2 * vm + sum(w.map((v, i) => v * v * xs[i]!.o)));
    if (q > top.q + 1e-9) top = { q, c, w };
  }
  return top;
}
const shares = (q: Question) => rows(q).map(([r, b, o]) => ({ r: r!, b: b!, o: o! }));

describe('V33 single index, multifactor and arbitrage pricing models: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V33.how-many-estimates': (q) => {
        const k = cap(q, /from (\d+) shares/);
        if (!/without/.test(q.prompt.text)) return k + k + k + 1 + 1;
        let total = 0;
        for (let i = 1; i <= k; i++) total += 1 + i; // a return, and the covariances with itself and the shares before
        return total;
      },
      'V33.total-risk-from-its-two-parts': (q) => {
        const [sm, own] = pc(q) as [number, number];
        return Math.sqrt((d(q, /beta of (\d\.\d)/) * sm) ** 2 + own ** 2);
      },
      'V33.part-that-the-index-explains': (q) => {
        const m = d(q, /beta of (\d\.\d)/) ** 2 * pc(q)[0]! ** 2;
        return (100 * m) / (m + cap(q, /own variance is (\d+)/));
      },
      'V33.covariance-from-two-betas': (q) => {
        const [a, b] = [...q.prompt.text.matchAll(/beta of (\d\.\d)/g)].map((m) => Number(m[1])) as [number, number];
        return a * b * pc(q)[0]! ** 2;
      },
      'V33.risk-after-spreading-over-many-shares': (q) => {
        const [own, sm] = pc(q) as [number, number];
        const [k, b] = [cap(q, /amounts of (\d+) shares/), d(q, /has a beta of (\d(?:\.\d)?)/)];
        let v = 0;
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) v += (b * b * sm * sm + (i === j ? own * own : 0)) / k ** 2;
        return Math.sqrt(v);
      },
      'V33.correlation-of-two-shares-through-the-index': (q) => {
        const [s1, s2, sm] = pc(q) as [number, number, number];
        const [b1, b2] = [...q.prompt.text.matchAll(/beta of (\d\.\d)/g)].map((m) => Number(m[1])) as [number, number];
        return ((b1 * sm) / s1) * ((b2 * sm) / s2);
      },
      'V33.risk-of-a-portfolio-of-three': (q) => {
        const p = pc(q);
        const xs = rows(q);
        expect(p[0]! + p[1]! + p[2]!).toBe(100);
        const beta = sum(xs.map((r, i) => (p[i]! / 100) * r[0]!));
        return Math.sqrt(beta ** 2 * p[3]! ** 2 + sum(xs.map((r, i) => (p[i]! / 100) ** 2 * r[1]!)));
      },
      'V33.first-in-the-ranking': (q) => {
        const f = pc(q)[0]!;
        const k = shares(q).map((x) => (x.r - f) / x.b);
        return `Share ${'ABCD'[k.indexOf(Math.max(...k))]}`;
      },
      'V33.cut-off-rate': (q) => best(shares(q), pc(q)[0]!, cap(q, /index is (\d+) \(/)).c,
      'V33.share-of-money-in-the-best-portfolio': (q) => {
        const [f, c] = [pc(q)[0]!, d(q, /shares is ([\d.]+) points/)];
        const z = shares(q).map((x) => Math.max(0, (x.b / x.o) * ((x.r - f) / x.b - c)));
        expect(z.filter((v) => v > 0)).toHaveLength(2);
        return (100 * z['ABC'.indexOf(/into Share ([ABC])/.exec(q.prompt.text)![1]!)]!) / sum(z);
      },
      'V33.return-from-two-factor-prices': (q) => {
        const [p1, p2, f] = pc(q) as [number, number, number];
        const [, a, b] = /sensitivities of ([\d.]+) and ([\d.]+) to/.exec(q.prompt.text)!;
        return f + Number(a) * p1 + Number(b) * p2;
      },
      'V33.factor-price-behind-two-funds': (q) => {
        const f = pc(q)[0]!;
        const [[ra, a1, a2], [rb, b1, b2]] = rows(q) as [number[], number[]];
        // Weights that leave a sensitivity of 1 to one factor and 0 to the other.
        const first = /factors: (.+?) \(first\)/.exec(q.prompt.text)![1] === /\*\*(.+?)\*\*/.exec(q.prompt.text)![1];
        const [x, y] = first ? [1, 0] : [0, 1];
        const det = a1! * b2! - b1! * a2!;
        const [wa, wb] = [(x * b2! - b1! * y) / det, (a1! * y - x * a2!) / det];
        return wa * (ra! - f) + wb * (rb! - f);
      },
      'V33.return-after-two-surprises': (q) => {
        const [mean, g0, g1, i0, i1] = pc(q) as [number, number, number, number, number];
        const [bg, bi] = [d(q, /economy is ([+−][\d.]+), and/), d(q, /inflation ([+−][\d.]+\d)\./)];
        const own = cap(q, /(?:added|took away) (\d) point/) * (/added/.test(q.prompt.text) ? 1 : -1);
        return mean + bg * (g1 - g0) + bi * (i1 - i0) + own;
      },
      'V33.loan-in-a-copy-of-a-fund': (q) => {
        const [, a, b] = /sensitivities of ([\d.]+) and ([\d.]+), with/.exec(q.prompt.text)!;
        const v = cap(q, /with ₹ ([\d,]+) of own/);
        const left = v - Number(a) * v - Number(b) * v;
        expect(/has to be lent/.test(q.prompt.text)).toBe(left > 0);
        return Math.abs(left);
      },
      'V33.gain-from-an-arbitrage': (q) => {
        const [ra, rz, f] = pc(q) as [number, number, number];
        const [ba, bz] = [...q.prompt.text.matchAll(/sensitivity of (\d(?:\.\d+)?)/g)].map((m) => Number(m[1])) as [number, number];
        const v = cap(q, /(?:buys|sells) ₹ ([\d,]+) of/);
        const gap = rz - (f + ((ra - f) / ba) * bz);
        expect(/dealer buys/.test(q.prompt.text)).toBe(gap > 0);
        return (Math.abs(gap) * v) / 100;
      },
      'V33.buy-or-sell-with-four-factors': (q) => {
        const [f, expects] = pc(q) as [number, number];
        // Pay for one factor after the other out of the expected return: what is left over decides.
        const left = rows(q).reduce((x, [p, b]) => x - p! * b!, expects - f);
        return `${left > 0 ? 'Buy' : 'Sell'}: the model asks for ${Number((expects - left).toFixed(6))}%`;
      },
      'V33.gain-in-one-state-of-a-trade-in-three-shares': (q) => {
        const t = q.prompt.tables![0]!;
        const k = t.head.indexOf(/state is “(.+?)”/.exec(q.prompt.text)![1]!) - 1;
        const [x, y, z] = rows(q) as [number[], number[], number[]];
        const sold = cap(q, /sells (\d+) shares/);
        const bought = (sold * (x[0]! + y[0]!)) / z[0]!;
        expect(Number.isInteger(bought)).toBe(true);
        const gain = (i: number) => bought * z[i]! - sold * (x[i]! + y[i]!);
        // An arbitrage: nothing is paid today, and every state brings a gain.
        expect(gain(0)).toBe(0);
        expect(Math.min(gain(1), gain(2), gain(3))).toBeGreaterThan(0);
        // Z alone is not the best share in every state, so nothing can be seen at a glance.
        expect([1, 2, 3].some((i) => Math.max(x[i]! / x[0]!, y[i]! / y[0]!) > z[i]! / z[0]!)).toBe(true);
        return gain(k);
      },
      'V33.extra-return-with-three-factors': (q) => sum(rows(q).map(([p, b]) => p! * b!)),
    },
  });
  intermediateChecks(templates, pack);

  it('four factors: one sensitivity is below nil, both verdicts occur, and the verdict is never given away by a lone option', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V33.buy-or-sell-with-four-factors', seed);
      expect(rows(q).filter(([, b]) => b! < 0), `seed ${seed}`).toHaveLength(1);
      expect(q.options.filter((o) => o.text.startsWith('Buy')), `seed ${seed}`).toHaveLength(2);
      seen.add(answerOf(q).split(':')[0]!);
    }
    expect(seen.size).toBe(2);
  });

  it('notes and reasons read well: no note says twice how returns are taken, and no reason speaks only to the wrong wording', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V33.covariance-from-two-betas', seed);
      expect(q.conventions.filter((c) => /in percent, as 12/.test(c)), `seed ${seed}`).toHaveLength(1);
      const three = build<McqQuestion>(templates, 'V33.three-statements-on-the-index-model', seed);
      expect(JSON.stringify(three)).not.toContain('The slope is beta.');
    }
  });

  it('the ranking: the first share is ahead by a clear margin', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'V33.first-in-the-ranking', seed);
      const k = shares(q).map((x) => (x.r - pc(q)[0]!) / x.b).sort((a, b) => b - a);
      expect(k[0]! / k[1]!, `seed ${seed}`).toBeGreaterThan(1.01);
      expect(n(answerOf(q))).toBeNaN();
    }
  });
});
