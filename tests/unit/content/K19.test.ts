import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K19.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K19';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pairs = (q: McqQuestion, t: number) => rows(q, t).map((r) => [n(r[0]), Number(r[1])] as const);
const bigLoss = (q: McqQuestion) => (q.prompt.text.includes('a loss of') ? -1 : 1);

describe('K19 decisions with probabilities: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K19.average-when-the-price-moves-the-demand': (q) => {
        const [p, c] = rs(q) as [number, number];
        const rival = pc(q)[0]! / 100;
        const mean = (a: number, b: number) => add(rows(q).map((r) => n(r[a]) * Number(r[b])));
        return (p - c) * (rival * mean(0, 1) + (1 - rival) * mean(2, 3));
      },
      'K19.two-years-that-hang-together': (q) => {
        const [out, g, b, hi, lo] = rs(q) as [number, number, number, number, number];
        const [p, x, y] = pc(q).map((v) => v / 100) as [number, number, number];
        const high = p * x + (1 - p) * y;
        return p * g + (1 - p) * b + high * hi + (1 - high) * lo * bigLoss(q) - out;
      },
      'K19.expected-profit-with-a-penalty-for-delay': (q) => {
        const [price, fee, bonus, mat, week] = rs(q) as [number, number, number, number, number];
        const plan = cap(q, /within (\d+) weeks/);
        const ps = pairs(q, 0);
        const late = add(ps.map(([w, p]) => Math.max(0, w - plan) * p));
        const early = add(ps.filter(([w]) => w < plan).map(([, p]) => p));
        return price - mat - week * add(ps.map(([w, p]) => w * p)) - fee * late + bonus * early;
      },
      'K19.chance-of-reaching-a-profit-target': (q) => {
        const [m, goal] = rs(q) as [number, number];
        let miss = 0;
        for (const [d, a] of pairs(q, 0)) for (const [f, b] of pairs(q, 1)) if (d * m < goal + f) miss += a * b;
        return 100 - 100 * miss;
      },
      'K19.chance-of-winning-at-least-one-bid': (q) => 100 * (1 - pc(q).reduce((a, x) => a * (1 - x / 100), 1)),
      'K19.chance-of-breaking-even-with-three-doubts': (q) => {
        const price = rs(q)[0]!;
        let miss = 0;
        for (const [c, a] of pairs(q, 0)) for (const [f, b] of pairs(q, 1)) for (const [d, e] of pairs(q, 2)) if (d * (price - c) < f) miss += a * b * e;
        return 100 - 100 * miss;
      },
      'K19.price-that-passes-the-safety-rule': (q) => {
        const [c, f] = rs(q) as [number, number];
        const limit = pc(q)[0]!;
        const all = rows(q).map((r) => {
          const ps = r[4]!.split('; ').map(Number);
          const m = n(r[0]) - c;
          const need = f / m;
          return { name: r[0]!, safe: 100 * add(ps.filter((_, i) => n(r[i + 1]) >= need)), mean: add(ps.map((p, i) => p * n(r[i + 1]))) * m - f };
        });
        expect(all.some((x) => x.safe < limit - 1e-6)).toBe(true);
        return all.filter((x) => x.safe >= limit - 1e-6).sort((a, b) => b.mean - a.mean)[0]!.name;
      },
      'K19.how-likely-may-the-bad-case-be': (q) => {
        const x = n(answerOf(q));
        const [best, mid, loss] = rs(q) as [number, number, number];
        const p = pc(q)[0]!;
        // At this chance the average is nil, up to the rounding of the percentage.
        expect(Math.abs(p * mid + (100 - p - x) * best - x * loss)).toBeLessThanOrEqual(0.0051 * (best + loss));
        return (p * mid + (100 - p) * best) / (best + loss);
      },
      'K19.how-often-will-the-report-be-good': (q) => {
        const [p, h, x] = pc(q) as [number, number, number];
        return x + (p * (h - x)) / 100;
      },
      'K19.chance-after-the-report': (q) => {
        const [p, h, x] = pc(q) as [number, number, number];
        const [a, b] = q.prompt.text.includes('**good**') ? [h, x] : [100 - h, 100 - x];
        return 100 / (1 + ((100 - p) * b) / (p * a));
      },
      'K19.chance-of-a-bad-lot-after-a-sample': (q) => {
        const [lo, hi, p] = pc(q).map((v) => v / 100) as [number, number, number];
        const size = cap(q, /takes (\d) /);
        const k = ['none', 'one', 'two'].findIndex((w) => q.prompt.text.includes(`finds ${w} faulty`));
        // Item by item: orders in which k faulty items can come.
        const orders = Array.from({ length: 2 ** size }, (_, i) => i.toString(2).replace(/0/g, '').length).filter((x) => x === k).length;
        const s = (d: number) => Math.round(1e4 * orders * d ** k * (1 - d) ** (size - k) + 1e-7) / 1e4;
        return 100 / (1 + ((1 - p) * s(lo)) / (p * s(hi)));
      },
      'K19.what-to-do-after-the-report': (q) => {
        const [win, lose, sale] = rs(q) as [number, number, number];
        const [p, h, x] = pc(q) as [number, number, number];
        const [a, b] = q.prompt.text.includes('**good**') ? [h, x] : [100 - h, 100 - x];
        const now = Math.round((1e4 * p * a) / (p * a + (100 - p) * b)) / 1e4;
        const go = Math.round(now * (win + lose) - lose);
        const shown = `${go < 0 ? '−' : ''}₹ ${Math.abs(go).toLocaleString('en-IN')}`;
        return go > sale ? `Go ahead, worth ${shown} on average` : `Sell the plan, since going ahead is worth only ${shown}`;
      },
      'K19.how-sure-must-the-firm-be': (q) => {
        const x = n(answerOf(q)) / 100;
        const [sale, win, lose] = rs(q) as [number, number, number];
        expect(Math.abs(x * win - (1 - x) * lose - sale)).toBeLessThanOrEqual(0.000051 * (win + lose));
        return (100 * (sale + lose)) / (win + lose);
      },
      'K19.average-with-the-report-as-a-guide': (q) => {
        const [win, lose, fee] = rs(q) as [number, number, number];
        const [p, h, x] = pc(q).map((v) => v / 100) as [number, number, number];
        return p * h * win - (1 - p) * x * lose - fee;
      },
      'K19.risk-of-contracts-taken-together': (q) => Math.hypot(...rows(q).map((r) => n(r[2]))),
      'K19.risk-for-each-rupee-of-two-doubts': (q) => {
        const [m, f] = rs(q) as [number, number];
        const ps = pairs(q, 0);
        const mean = add(ps.map(([d, p]) => d * p));
        const square = add(ps.map(([d, p]) => d * d * p));
        return (100 * m * Math.sqrt(square - mean * mean)) / (mean * m - f);
      },
      'K19.best-plan-within-a-limit-of-risk': (q) => {
        const limit = pc(q)[0]!;
        return rows(q).filter((r) => (100 * n(r[2])) / n(r[1]) <= limit).sort((a, b) => n(b[1]) - n(a[1]))[0]![0]!;
      },
      'K19.chance-of-a-loss-on-the-normal-curve': (q) => {
        const [m, f] = rs(q) as [number, number];
        const z = (cap(q, /mean of ([\d,]+)/) - f / m) / cap(q, /deviation of ([\d,]+)/);
        const area = n(rows(q).find((r) => Math.abs(n(r[0]) - z) < 1e-9)![1]);
        return q.prompt.text.includes('chance of a loss') ? 100 - 100 * area : 100 * area;
      },
      'K19.price-that-is-safe-enough': (q) => {
        const p = pc(q)[0]!;
        const z = n(rows(q, 1).find((r) => Math.abs(100 * n(r[1]) - p) < 1e-6)![0]);
        const [l, m, h] = rows(q) as [string[], string[], string[]];
        return n(l[1]) + n(m[1]) + n(h[1]) + z * Math.hypot(n(l[2]), n(m[2]));
      },
      'K19.stock-for-a-wanted-safety': (q) => {
        const weeks = cap(q, /lasts (\d+) weeks/);
        const z = n(rows(q).find((r) => Math.abs(100 * n(r[1]) - pc(q)[0]!) < 1e-6)![0]);
        return weeks * cap(q, /mean of ([\d,]+)/) + z * cap(q, /deviation of ([\d,]+)/) * Math.sqrt(weeks);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the printed table of the normal curve holds the usual values', () => {
    const q = build<McqQuestion>(templates, 'K19.stock-for-a-wanted-safety', 1);
    expect(rows(q).map((r) => r[1])).toEqual(['0.6915', '0.7734', '0.8413', '0.8944', '0.9332', '0.9599', '0.9772']);
  });

  it('after a report both ways come up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) seen.add(answerOf(build<McqQuestion>(templates, 'K19.what-to-do-after-the-report', seed)).slice(0, 4));
    expect(seen.size).toBe(2);
  });
});
