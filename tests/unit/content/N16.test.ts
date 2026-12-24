import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N16.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N16';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s+]/g, '').replace('−', '-'));
const col = (q: McqQuestion, i = 1) => q.prompt.tables![0]!.rows.map((r) => num(r[i]!));
const find = (q: McqQuestion, re: RegExp, i = 1) => num(re.exec(q.prompt.text)![i]!);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]) => sum(xs) / xs.length;
const NAMES = ['April to June', 'July to September', 'October to December', 'January to March'];
/** The quarter that is named last in the question. */
const asked = (q: McqQuestion) => NAMES.map((n, i) => [q.prompt.text.lastIndexOf(n), i] as const).sort((a, b) => b[0] - a[0])[0]![1];
const pcts = (q: McqQuestion) => [...q.prompt.text.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1]));
const sign = (n: number) => `${n < 0 ? '−' : '+'} ${Math.abs(n).toLocaleString('en-IN')}`;
const plainly = (n: number) => n.toLocaleString('en-IN');

describe('N16 forecasting and time series: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N16.adding-or-multiplying': (q) => {
        const [t, s] = [col(q), col(q, 2)];
        const steady = Math.abs(s[0]! / t[0]! - s[3]! / t[3]!) < 1e-9;
        return steady ? `Multiplicative model, with an index of ${Math.round((100 * s[2]!) / t[2]!)}%` : `Additive model, with a season of ${sign(s[2]! - t[2]!)} units`;
      },
      'N16.what-season-and-trend-leave': (q) => (find(q, /sold ([\d,]+)/) * 10000) / (find(q, /is ([\d,]+) units/) * pcts(q)[0]!),
      'N16.how-many-trend-values': (q) => {
        const k = { three: 3, four: 4, five: 5, six: 6, seven: 7, twelve: 12 }[/by a (\w+)-/.exec(q.prompt.text)![1]!]!;
        const n = find(q, /figures for (\d+)/);
        return String(n - k + (k % 2));
      },
      'N16.line-through-two-halves': (q) => {
        const ys = col(q);
        const h = Math.floor(ys.length / 2);
        const [a, b] = [mean(ys.slice(0, h)), mean(ys.slice(ys.length - h))];
        const ahead = find(q, /forecast for (\d{4})/) - num(q.prompt.tables![0]!.rows.at(-1)![0]!.slice(0, 4));
        return b + ((b - a) / (ys.length - h)) * ((h - 1) / 2 + ahead);
      },
      'N16.trend-carried-past-the-averages': (q) => { const [a, b] = [find(q, /rise from ([\d,]+)/), find(q, /\) to ([\d,]+)/)]; return b + ((b - a) / 7) * (3 + asked(q)) + col(q)[asked(q)]!; },
      'N16.which-curve-for-the-trend': (q) => {
        const y = col(q);
        if (y[4] === y[0]) return 'No trend: the plain average of the years';
        if (y[1]! - y[0]! === y[4]! - y[3]!) return 'Straight line: y = a + bx';
        return Math.abs(y[1]! * y[3]! - y[4]! * y[0]!) < 1e-6 ? 'Exponential curve: log y = a + bx' : 'Parabola: y = a + bx + cx²';
      },
      'N16.move-the-origin': (q) => {
        const [, a, b, from, to] = /y = ([\d,]+) \+ (\d+)x.+with (\d{4}).+wants (\d{4})/.exec(q.prompt.text)!;
        return `y = ${plainly(num(a!) + num(b!) * (num(to!) - num(from!)))} + ${b}x`;
      },
      'N16.quarter-from-a-yearly-line': (q) => { const [A, B] = [find(q, /y = ([\d,]+)/), find(q, /\+ ([\d,]+)x/)]; return A / 4 + (B / 16) * (4 * (find(q, /of (\d{4})-\d\d\?/) - 2023) + asked(q) - 1.5); },
      'N16.bring-the-indices-to-400': (q) => (col(q)[asked(q)]! * 400) / sum(col(q)),
      'N16.bring-the-amounts-to-nil': (q) => sign(col(q)[asked(q)]! - mean(col(q))),
      'N16.index-by-ratio-to-trend': (q) => (mean(col(q, 2).map((s, i) => s / col(q)[i]!)) * 40000) / find(q, /add to (\d+)/),
      'N16.chain-of-link-relatives': (q) => {
        const l = col(q);
        const chain = [100];
        for (const x of [l[1]!, l[2]!, l[3]!, l[0]!]) chain.push((chain.at(-1)! * x) / 100);
        return chain[asked(q)]! - (asked(q) * (chain[4]! - 100)) / 4;
      },
      'N16.year-at-this-pace': (q) => (12 * find(q, /sold ([\d,]+)/)) / (pcts(q)[0]! / 100),
      'N16.count-the-quarters': (q) => {
        const t = 4 * (find(q, /of (\d{4})-\d\d\?/) - find(q, /April to June of (\d{4})/)) + asked(q);
        return ((find(q, /y = ([\d,]+)/) + t * find(q, /\+ (\d+)t/)) * col(q)[asked(q)]!) / 100;
      },
      'N16.growth-behind-season-and-price': (q) => { const [v1, v2] = rs(q) as [number, number]; const [a, b, p] = pcts(q) as [number, number, number]; return 100 * (v2 / b / (1 + p / 100) / (v1 / a) - 1); },
      'N16.average-error-in-per-cent': (q) => 100 * mean(col(q, 2).map((a, i) => Math.abs(a - col(q)[i]!) / a)),
      'N16.output-for-the-season': (q) => (find(q, / is ([\d,]+) /) * pcts(q)[0]!) / 100 + (q.prompt.text.includes('twice') ? 2 : 3) * mean(col(q).map(Math.abs)) - find(q, /begins with ([\d,]+)/),
    },
  });
  intermediateChecks(templates, pack);

  it('the right answer is not always the same kind', () => {
    const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
    expect(new Set(seeds.map((s) => answerOf(build(templates, 'N16.adding-or-multiplying', s)).slice(0, 8))).size).toBe(2);
    expect(new Set(seeds.map((s) => answerOf(build(templates, 'N16.which-curve-for-the-trend', s)))).size).toBe(4);
  });

  it('resort: the wrong option that sets the season off in points has the right sign', () => {
    const q = pack.handwritten.find((h) => h.prompt.text.includes('Guests down by 44%')) as McqQuestion;
    const fall = (100 * (360 - 640)) / 640;
    const season = (100 * (80 - 160)) / 160;
    expect(Math.round(fall - season)).toBe(6);
    expect(q.options.map((o) => o.text)).toContain('Business grew by 6%');
  });
});
