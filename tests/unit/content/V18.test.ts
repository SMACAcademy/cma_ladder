import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V18.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V18';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, i: number) => q.prompt.tables![0]!.rows.map((r) => n(r[i]));
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const two = (x: number) => Math.round(x * 10) / 10;

describe('V18 technical analysis: templates', () => {
  templateSuite(templates, {
    atLeast: 26,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V18.simple-average-today': (q) => mean([3, 4, 5, 6, 7].map((d) => at(q, String(d)))),
      'V18.exponential-average-next': (q) => {
        const [before, price] = rs(q) as [number, number];
        const days = cap(q, /over (\d+) days/);
        return (price * 2 + before * (days - 1)) / (days + 1);
      },
      'V18.exponential-average-over-days': (q) => {
        const p = col(q, 1);
        return p.slice(3).reduce((e, x) => (e + x) / 2, mean(p.slice(0, 3)));
      },
      'V18.close-that-keeps-the-average': (q) => {
        const p = col(q, 1);
        const close = n(answerOf(q));
        expect(mean([...p.slice(2), close]) - mean(p.slice(1))).toBeCloseTo(cap(q, /exactly ₹ (\d) higher/), 9);
        return close;
      },
      'V18.day-of-the-crossing': (q) => {
        const p = col(q, 1);
        for (let d = 5; d <= 9; d++) {
          const gap = (x: number) => mean(p.slice(x - 2, x)) - mean(p.slice(x - 4, x));
          if (gap(d) > 0 && gap(d - 1) < 0) return `Day ${d}`;
        }
        return 'none';
      },
      'V18.rule-after-its-costs': (q) => {
        const k = pc(q)[0]! / 100;
        return q.prompt.tables![0]!.rows.reduce((s, r) => s + n(r[2]) * (1 - k) - n(r[1]) * (1 + k), 0);
      },
      'V18.target-of-the-pattern': (q) => {
        const head = cap(q, /head at ₹ ([\d,]+)/);
        const neck = cap(q, /level at ₹ ([\d,]+)/);
        return neck - Math.abs(head - neck);
      },
      'V18.read-the-candle': (q) => {
        const [o, h, l, c] = rs(q) as [number, number, number, number];
        const [low, high] = [Math.min(o, c), Math.max(o, c)];
        return `${c > o ? 'Light' : 'Dark'} body from ₹ ${low} to ₹ ${high}, upper shadow of ₹ ${h - high}, lower shadow of ₹ ${low - l}`;
      },
      'V18.strength-index-from-closes': (q) => {
        const p = col(q, 1);
        let [up, all] = [0, 0];
        for (let i = 1; i < p.length; i++) {
          const d = p[i]! - p[i - 1]!;
          all += Math.abs(d);
          if (d > 0) up += d;
        }
        return (100 * up) / all;
      },
      'V18.strength-index-carried-on': (q) => {
        const [g, l, y, t] = [...q.prompt.text.matchAll(/₹ ([\d,.]*\d)/g)].map((m) => n(m[1])) as [number, number, number, number];
        const gain = (g * 13 + Math.max(0, t - y)) / 14;
        const loss = (l * 13 + Math.max(0, y - t)) / 14;
        return 100 - 100 / (1 + gain / loss);
      },
      'V18.stochastic-of-five-days': (q) => {
        const [low, high] = [Math.min(...col(q, 2)), Math.max(...col(q, 1))];
        return (100 * (col(q, 3)[4]! - low)) / (high - low);
      },
      'V18.strength-against-the-index': (q) => {
        const [s, i] = [...q.prompt.text.matchAll(/(rose|fell) by (\d+)%/g)].map((m) => 100 + (m[1] === 'rose' ? 1 : -1) * Number(m[2])) as [number, number];
        const x = (s * 100) / i - 100;
        return `It ${x > 0 ? 'rose' : 'fell'} by ${two(Math.abs(x) + 1e-9).toFixed(1)}%`;
      },
      'V18.on-balance-volume': (q) => {
        const [p, v] = [col(q, 1), col(q, 2)];
        return v.slice(1).reduce((s, x, i) => (p[i + 1]! > p[i]! ? s + x : p[i + 1]! < p[i]! ? s - x : s), cap(q, /stands at ([\d,]+) shares/));
      },
      'V18.breadth-against-the-index': (q) => {
        const line = col(q, 1).reduce((s, x, i) => s + x - col(q, 2)[i]!, 0);
        const index = col(q, 4)[3]! - cap(q, /closed at ([\d,]+)/);
        return `The line ${line > 0 ? 'rises' : 'falls'} by ${Math.abs(line).toLocaleString('en-IN')}, so breadth ${line * index > 0 ? 'confirms' : 'does not confirm'} the index`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('breadth confirms the index in some months and contradicts it in others', () => {
    const yes = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'V18.breadth-against-the-index', i + 1))).filter((x) => x.includes('confirms')).length;
    expect(yes).toBeGreaterThan(60);
    expect(yes).toBeLessThan(140);
  });
});
