import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V09';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const sign = (s: string) => (s.trim().startsWith('−') ? -1 : 1) * n(s);
const rows = (q: McqQuestion, t = 0) => q.prompt.tables![t]!.rows.map((r) => r.map(sign));
const show = (x: number) => `${x < 0 ? '−' : ''}₹ ${Math.abs(Math.round(x + (x < 0 ? -1e-7 : 1e-7))).toLocaleString('en-IN')}`;
const fac = (q: McqQuestion) => /to \d: ([\d., ]+)\./.exec(q.conventions!.join(' '))![1]!.split(', ').map(Number) as [number, number, number];
const p0 = (q: McqQuestion) => cap(q, /chance of (0\.\d)/);

describe('V09 decision trees for projects: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'V09.npv-of-one-path': (q) => {
        const [o, y] = rs(q) as [number, number];
        const f = fac(q);
        const r = rows(q)[q.prompt.text.includes('**poor path**') ? 1 : 0]!;
        return show(y * f[0] + r[1]! * f[1] + r[2]! * f[2] - o);
      },
      'V09.expected-npv-from-a-list-of-ends': (q) => {
        const t = q.prompt.tables![0]!.rows;
        let left = 1;
        return show(t.reduce((a, r) => { const p = r[1] === 'missing' ? left : Number(r[1]); left -= p; return a + p * sign(r[2]!); }, 0));
      },
      'V09.chance-of-a-path-through-three-years': (q) => {
        const [p, g, b] = pc(q) as [number, number, number];
        const [x, y, z] = /\*\*(\w+) – (\w+) – (\w+)\*\*/.exec(q.prompt.text)!.slice(1).map((w) => w === 'good') as [boolean, boolean, boolean];
        const s = (from: boolean, to: boolean) => (to ? (from ? g : b) : 100 - (from ? g : b));
        return ((x ? p : 100 - p) * s(x, y) * s(y, z)) / 10000;
      },
      'V09.conditional-chance-from-joint-chances': (q) => {
        const [first, second] = [...q.prompt.text.matchAll(/\*\*(good|poor)\*\*/g)].map((m) => m[1]!) as [string, string];
        const t = q.prompt.tables![0]!.rows.filter((r) => r[0]!.toLowerCase() === first);
        const all = t.reduce((a, r) => a + Number(r[2]), 0);
        return (100 * Number(t.find((r) => r[1]!.toLowerCase() === second)![2])) / all;
      },
      'V09.sell-or-go-on-after-a-poor-year': (q) => {
        const [s, h, l] = rs(q) as [number, number, number];
        const f = fac(q);
        return Math.max(s * f[0], (l + p0(q) * (h - l)) * f[1]);
      },
      'V09.expected-npv-with-a-way-out': (q) => {
        const [o, s] = rs(q) as [number, number];
        const [f1, f2] = fac(q);
        const [g, b] = rows(q).map((r) => r[1]! * f1 + Math.max(s * f1, r[2]! * f2)) as [number, number];
        return show(b + p0(q) * (g - b) - o);
      },
      'V09.what-the-way-out-adds-today': (q) => {
        const [x, y, s] = rs(q) as [number, number, number];
        const f = fac(q);
        return p0(q) * (s * f[0] - x * f[1] - y * f[2]);
      },
      'V09.expected-npv-of-a-tree-over-three-years': (q) => {
        const [o, h, l] = rs(q) as [number, number, number];
        const [p, g, b] = [...q.prompt.text.matchAll(/chance of (0\.\d)/g)].map((m) => Number(m[1])) as [number, number, number];
        const f = fac(q);
        let v = 0;
        // All eight paths, one after the other.
        for (let i = 0; i < 8; i++) {
          const y = [i & 4, i & 2, i & 1].map(Boolean) as [boolean, boolean, boolean];
          const w = (y[0] ? p : 1 - p) * (y[1] ? (y[0] ? g : b) : 1 - (y[0] ? g : b)) * (y[2] ? (y[1] ? g : b) : 1 - (y[1] ? g : b));
          v += w * (y.reduce((a, x, k) => a + (x ? h : l) * f[k]!, 0) - o);
        }
        return show(v);
      },
      'V09.sale-price-that-saves-the-plan': (q) => {
        const [o, a1, a2, b1] = rs(q) as [number, number, number, number];
        const [f1, f2] = fac(q);
        const x = n(answerOf(q));
        const p = p0(q);
        expect(Math.abs(p * (a1 * f1 + a2 * f2) + (1 - p) * (b1 + x) * f1 - o)).toBeLessThan(1);
        return x;
      },
      'V09.best-year-to-give-up': (q) => {
        const t = rows(q);
        // One more year is worth it if it beats the sale value of the year before; the best year wins over all others.
        let [best, lead, now] = [1, 0, 0];
        for (let i = 1; i < t.length; i++) {
          now += (t[i]![1]! + t[i]![2]!) * t[i]![3]! - t[i - 1]![2]! * t[i - 1]![3]!;
          if (now > lead) [best, lead] = [i + 1, now];
        }
        return `At the end of year ${best}`;
      },
      'V09.expected-npv-with-room-to-grow': (q) => {
        const [o, c, big] = rs(q) as [number, number, number];
        const [f1, f2] = fac(q);
        const [g, b] = rows(q) as [number[], number[]];
        return show(p0(q) * (g[1]! * f1 + Math.max(g[2]! * f2, big * f2 - c * f1)) + (1 - p0(q)) * (b[1]! * f1 + b[2]! * f2) - o);
      },
      'V09.chance-from-which-growth-pays': (q) => {
        const x = n(answerOf(q)) / 100;
        const [f1, f2] = fac(q);
        const [h, l] = rows(q) as [number[], number[]];
        const net = (p: number) => (p * (h[1]! - h[2]!) + (1 - p) * (l[1]! - l[2]!)) * f2 - rs(q)[0]! * f1;
        expect(net(x + 0.0001)).toBeGreaterThan(0);
        expect(net(x - 0.0001)).toBeLessThan(0);
        return 100 * x;
      },
      'V09.chance-of-a-negative-npv-in-the-tree': (q) => {
        const [o, s] = rs(q) as [number, number];
        const [p, g, b] = [...q.prompt.text.matchAll(/chance of (0\.\d)/g)].map((m) => Number(m[1])) as [number, number, number];
        const [f1, f2] = fac(q);
        const [y1, y2] = rows(q) as [number[], number[]];
        const end = (a: number, z: number) => a * f1 + z * f2 < o;
        let bad = p * ((end(y1[1]!, y2[1]!) ? g : 0) + (end(y1[1]!, y2[2]!) ? 1 - g : 0));
        if (s * f1 > (b * y2[1]! + (1 - b) * y2[2]!) * f2) bad += (y1[2]! + s) * f1 < o ? 1 - p : 0;
        else bad += (1 - p) * ((end(y1[2]!, y2[1]!) ? b : 0) + (end(y1[2]!, y2[2]!) ? 1 - b : 0));
        return 100 * bad;
      },
      'V09.spread-of-the-tree-with-a-way-out': (q) => {
        const s = rs(q)[1]!;
        const [f1, f2] = fac(q);
        const [g, b] = q.prompt.tables![0]!.rows as [string[], string[]];
        expect(s * f1).toBeGreaterThan(n(b[2]!.replace(/, if.*/, '')) * f2);
        return Math.sqrt(p0(q) * (1 - p0(q))) * (n(g[1]!) * f1 + n(g[2]!) * f2 - (n(b[1]!) + s) * f1);
      },
      'V09.expected-npv-of-a-plan-with-a-trial-year': (q) => {
        const [t, m, h, l] = rs(q) as [number, number, number, number];
        const [p, g] = [...q.prompt.text.matchAll(/chance of (0\.\d)/g)].map((x) => Number(x[1])) as [number, number];
        const f = fac(q);
        const ends = [[p * g, h], [p * (1 - g), l]].map(([w, x]) => w! * (x! * f[1] + x! * f[2] - m * f[0] - t));
        return show(ends[0]! + ends[1]! - (1 - p) * t);
      },
      'V09.first-step-over-two-years': (q) => {
        const [L, S, G, big] = rs(q) as [number, number, number, number];
        const [f1, f2] = fac(q);
        const [l, s] = rows(q) as [number[], number[]];
        const p = p0(q);
        const flat = (r: number[]) => (p * r[1]! + (1 - p) * r[2]!) * (f1 + f2);
        const plans: [string, number][] = [['Start large', flat(l) - L], ['Start small, and grow after a good year 1', flat(s) - S + p * ((big - s[1]!) * f2 - G * f1)], ['Start small, and stay small in any case', flat(s) - S], ['Do not start', 0]];
        return plans.sort((a, b) => b[1] - a[1])[0]![0];
      },
    },
  });
  intermediateChecks(templates, pack);

  it.each(['V09.npv-of-one-path', 'V09.expected-npv-from-a-list-of-ends', 'V09.expected-npv-with-a-way-out', 'V09.expected-npv-of-a-tree-over-three-years', 'V09.expected-npv-with-room-to-grow', 'V09.expected-npv-of-a-plan-with-a-trial-year'])('%s: the sign varies and so does the place of the answer', (id) => {
    let below = 0;
    const places = [0, 0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, id, seed);
      const v = sign(answerOf(q));
      if (v < 0) below++;
      places[q.options.filter((o) => sign(o.text) < v).length]!++;
    }
    expect(below).toBeGreaterThan(15);
    expect(below).toBeLessThan(170);
    expect(Math.max(...places), places.join(' ')).toBeLessThanOrEqual(144);
  });

  it.each([['V09.first-step-over-two-years', 4], ['V09.best-year-to-give-up', 4]] as const)('%s: every answer comes up', (id, many) => {
    const seen = new Map<string, number>();
    for (let seed = 1; seed <= 200; seed++) {
      const a = answerOf(build<McqQuestion>(templates, id, seed));
      seen.set(a, (seen.get(a) ?? 0) + 1);
    }
    expect(seen.size).toBe(many);
    expect(Math.min(...seen.values())).toBeGreaterThan(15);
  });

  it('the trainee’s tree of joint chances names all four paths and the sum that comes out', () => {
    const stem = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'V09.what-is-wrong-with-this-project-tree', i + 1).prompt.text).find((t) => t.includes('A trainee multiplies'))!;
    const [p, q, gg, gp, pg, pp, total] = [...stem.matchAll(/0\.\d+/g)].map((m) => Number(m[0])) as [number, number, number, number, number, number, number];
    expect(gg + gp + pg + pp).toBeCloseTo(1, 9);
    expect(p * (gg + gp) + q * (pg + pp)).toBeCloseTo(total, 9);
  });
});
