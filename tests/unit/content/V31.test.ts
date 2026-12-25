import { describe } from 'vitest';
import { pack } from '@/content/V/V31.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V31';
import { cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const flat = (x: string | undefined) => Number((x ?? 'x').replace('−', '-').replace(/[₹%,\s]/g, ''));
/** Growth factors of all moves in the text, in their order. */
const factors = (q: McqQuestion) => [...q.prompt.text.matchAll(/(rise|fall) by (\d+)%/g)].map((m) => 1 + ((m[1] === 'fall' ? -1 : 1) * Number(m[2])) / 100);
const power = (x: number, k: number) => Array.from({ length: k }).reduce<number>((a) => a * x, 1);

describe('V31 asset allocation: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V31.part-in-shares-for-the-goal': (q) => {
        const [a, b, c, bonds, shares] = pc(q) as [number, number, number, number, number];
        // Look for the part whose return covers everything.
        let [lo, hi] = [0, 1];
        for (let i = 0; i < 60; i++) { const w = (lo + hi) / 2; if (w * shares + (1 - w) * bonds < a + b + c) lo = w; else hi = w; }
        return lo * 100;
      },
      'V31.gain-of-a-tactical-shift': (q) => {
        const [p, , now, s, b] = pc(q) as [number, number, number, number, number];
        return ((rs(q)[0]! * (now - p)) / 100) * ((s - b) / 100);
      },
      'V31.weight-of-shares-after-a-year': (q) => {
        const [w, , s, b] = pc(q) as [number, number, number, number];
        const x = 1 + (/shares lose/.test(q.prompt.text) ? -s : s) / 100;
        return 100 / (1 + ((100 - w) * (1 + b / 100)) / (w * x));
      },
      'V31.trade-back-to-the-target': (q) => {
        const xs = q.prompt.tables![0]!.rows.map((r) => n(r[1]!));
        const w = pc(q)[0]! / 100;
        return Math.round(Math.abs((1 - w) * xs[0]! - w * (xs[1]! + xs[2]!)));
      },
      'V31.move-of-prices-that-reaches-the-band': (q) => {
        const [w, lo, hi] = pc(q) as [number, number, number];
        const edge = /prices rise/.test(q.prompt.text) ? hi : lo;
        const x = 100 * (((edge / (100 - edge)) * (100 - w)) / w - 1);
        return `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(1)}%`;
      },
      'V31.buy-and-hold-after-a-move': (q) => {
        const [a, b] = factors(q) as [number, number];
        return pc(q)[0]! * (1 - a * b);
      },
      'V31.constant-mix-over-two-moves': (q) => {
        const w = pc(q)[0]! / 100;
        return factors(q).reduce((v, f) => v * (w * f + 1 - w), rs(q)[0]!);
      },
      'V31.constant-mix-ahead-after-a-turn': (q) => {
        const w = pc(q)[0]! / 100;
        const low = cap(q, /stands at (\d+)/) / 100;
        return Math.round(rs(q)[0]! * ((w * low + 1 - w) * (w / low + 1 - w) - 1));
      },
      'V31.shares-by-floor-and-multiple': (q) => cap(q, /multiple of ([\d.]+)/) * (rs(q)[0]! - rs(q)[1]!),
      'V31.trade-after-a-move-by-the-multiple': (q) => {
        // Trade = (multiple − 1) × gain or loss of the shares.
        return (cap(q, /multiple of ([\d.]+)/) - 1) * Math.abs(rs(q)[2]! * (factors(q)[0]! - 1));
      },
      'V31.sudden-fall-that-eats-the-cushion': (q) => {
        const [s, b, f] = rs(q) as [number, number, number];
        return (100 * (s + b - f)) / s;
      },
      'V31.floor-from-a-promised-sum': (q) => {
        const [total, sum] = rs(q) as [number, number];
        return cap(q, /multiple of ([\d.]+)/) * (total - Math.round(sum / power(1 + pc(q)[0]! / 100, cap(q, /in (\d) years/))));
      },
      'V31.constant-proportion-over-two-moves': (q) => {
        const [floor, total] = rs(q) as [number, number];
        const m = cap(q, /multiple of ([\d.]+)/);
        let [v, s] = [total, m * (total - floor)];
        for (const f of factors(q)) { v = s * f + v - s; s = m * (v - floor); }
        return Math.round(v);
      },
      'V31.order-of-three-plans': (q) => {
        const [x, y, z] = q.prompt.tables![0]!.rows.map((r) => flat(r[1])) as [number, number, number];
        // Only the direction of the second move against the first one matters.
        return (y - x) * (z - y) > 0 ? 'Constant proportion, then buy and hold, then constant mix' : 'Constant mix, then buy and hold, then constant proportion';
      },
      'V31.return-that-an-active-fund-must-earn': (q) => {
        const [index, fee, own, turn, deal] = pc(q) as [number, number, number, number, number];
        return index + (own - fee) + turn * (deal / 100);
      },
      'V31.return-of-the-other-active-investors': (q) => {
        const [market, , part, lead, cost] = pc(q) as [number, number, number, number, number];
        return market - ((lead - market) * part) / (100 - part) - cost;
      },
      'V31.lead-that-the-satellites-must-earn': (q) => {
        const [a, core, b, sat] = pc(q) as [number, number, number, number];
        return (a * core + b * sat) / b;
      },
      'V31.largest-satellite-for-a-limit': (q) => (100 * pc(q)[2]!) / pc(q)[1]!,
      'V31.what-a-higher-cost-takes-in-years': (q) => {
        const [low, high, g] = pc(q) as [number, number, number];
        const years = cap(q, /for (\d+) years/);
        return Math.round(rs(q)[0]! * power(1 + (g - low) / 100, years)) - Math.round(rs(q)[0]! * power(1 + (g - high) / 100, years));
      },
    },
  });
  intermediateChecks(templates, pack);
});
