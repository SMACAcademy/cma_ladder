import { describe, expect, it } from 'vitest';
import { pack } from '@/content/N/N17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/N/N17';
import { answerOf, build, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹%,\s+]/g, '').replace('−', '-'));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const col = (q: McqQuestion, i = 1) => rows(q).map((r) => num(r[i]!));
const find = (q: McqQuestion, re: RegExp, i = 1) => num(re.exec(q.prompt.text)![i]!);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sign = (n: number) => (n === 0 ? '0' : `${n < 0 ? '−' : '+'} ${Math.abs(n).toLocaleString('en-IN')}`);
const plane = (q: McqQuestion) => { const [, a, s, b, t, c] = /y = ([\d,]+) ([+−]) ([\d,]+)x₁ ([+−]) ([\d,]+)x₂/.exec(q.prompt.text)!; return [num(a!), num(`${s === '−' ? '−' : ''}${b}`), num(`${t === '−' ? '−' : ''}${c}`)] as [number, number, number]; };
const WORDS = ['nil', 'one', 'two', 'three', 'four'];

describe('N17 regression and other models: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'N17.left-over-of-one-case': (q) => { const [, a, b, x, y] = /y = ([\d,]+) \+ ([\d,]+)x\. In one case there were (\d+).+y was ([\d,]+)\./.exec(q.prompt.text)!.map(num); return sign(y! - (a! + b! * x!)); },
      'N17.constant-from-the-averages': (q) => find(q, /and y was ([\d,]+)/) - num(/line is (−?[\d,]+)\./.exec(q.prompt.text)![1]!) * find(q, /x was (\d+)/),
      'N17.forecast-from-two-causes': (q) => { const [a, b, c] = plane(q); const [x, z] = col(q) as [number, number]; return a + b * x + c * z; },
      'N17.slope-with-a-second-cause': (q) => { const [a, b, c, d, e] = col(q) as [number, number, number, number, number]; return (b * d - c * e) / (a * b - c * c); },
      'N17.share-that-is-explained': (q) => 100 - (100 * find(q, /line add up to ([\d,]+)/)) / find(q, /average add up to ([\d,]+)/),
      'N17.where-the-line-gives-nothing': (q) => find(q, /y = ([\d,]+)/) / find(q, /− (\d+)x/),
      'N17.weight-of-an-old-month': (q) => { const a = find(q, /constant (0\.\d)/); return 100 * a * (1 - a) ** WORDS.indexOf(/sales of (\w+) month/.exec(q.prompt.text)![1]!); },
      'N17.two-clerks-two-starts': (q) => (find(q, /other with ([\d,]+)/) - find(q, /forecast of ([\d,]+)/)) * (1 - find(q, /constant of (0\.\d)/)) ** WORDS.indexOf(/sales of (\w+) months/.exec(q.prompt.text)![1]!),
      'N17.behind-a-steady-rise': (q) => find(q, /risen by (\d+)/) / find(q, /constant ([\d.]+\d)/),
      'N17.mean-of-the-squared-errors': (q) => sum(col(q, 2).map((s, i) => (s - col(q)[i]!) ** 2)) / 5,
      'N17.two-measures-two-models': (q) => {
        const less = (p: number) => (sum(col(q, 1).map((e) => Math.abs(e) ** p)) < sum(col(q, 2).map((e) => Math.abs(e) ** p)) ? 'A' : 'B');
        return less(1) === less(2) ? `Model ${less(1)} by both measures` : `${less(1)} by the absolute errors, ${less(2)} by the squared ones`;
      },
      'N17.cheapest-model-for-the-stock': (q) => {
        const [short, over] = rs(q) as [number, number];
        const bill = (i: number) => sum(col(q, i).map((e) => (e > 0 ? e * short : -e * over)));
        return `Model ${bill(1) < bill(2) ? 'A' : 'B'}, with errors that cost ₹ ${Math.min(bill(1), bill(2)).toLocaleString('en-IN')}`;
      },
      'N17.output-that-others-need': (q) => sum(rows(q).map((r) => (num(r[1]!) * num(r[2]!)) / 100)) + rs(q)[1]!,
      'N17.two-industries-that-feed-each-other': (q) => {
        const [[a, b, d], [c, e, f]] = rows(q).map((r) => r.slice(1).map(num)) as [[number, number, number], [number, number, number]];
        // From the second row, Q = (cP + f) ÷ (1 − e). Put this into the first.
        return (d + (b * f) / (1 - e)) / (1 - a - (b * c) / (1 - e));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each verdict of the two measures comes up, and the plan outside is the only one outside', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) {
      seen.add(answerOf(build(templates, 'N17.two-measures-two-models', seed)));
      const q = build<McqQuestion>(templates, 'N17.which-plan-lies-outside-the-data', seed);
      const out = q.options.filter((o) => [...o.text.matchAll(/= (\d+)/g)].some((m, i) => Number(m[1]) < num(rows(q)[i]![1]!) || Number(m[1]) > num(rows(q)[i]![2]!)));
      expect(out.map((o) => o.text)).toEqual([answerOf(q)]);
      const r = build<McqQuestion>(templates, 'N17.what-one-coefficient-says', seed);
      const [, b, c] = plane(r);
      const n = num(/the number (−?[\d,]+) to/.exec(r.prompt.text)![1]!);
      expect([b, c]).toContain(n);
      expect(answerOf(r)).toContain(`${Math.abs(n)} ${n < 0 ? 'fewer' : 'more'}`);
    }
    expect(seen.size).toBe(4);
  });

  it('a week has seven days, and the two clerks begin with sizes that go together', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'N17.which-plan-lies-outside-the-data', seed);
      expect(q.prompt.text).toContain('certainly');
      if (rows(q)[1]![0]!.includes('rainy days')) for (const o of q.options) expect(Number(/x₂ = (\d+)/.exec(o.text)![1])).toBeLessThanOrEqual(7);
      const c = build<McqQuestion>(templates, 'N17.two-clerks-two-starts', seed);
      expect(find(c, /other with ([\d,]+)/) / find(c, /forecast of ([\d,]+)/)).toBeLessThan(2.5);
    }
  });

  it('two measures: in a split, the model with the smaller sum has the worst week', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'N17.two-measures-two-models', seed);
      const m = /Model ([AB]) has no miss of that size/.exec(q.explanation);
      if (!m) continue;
      const top = [1, 2].map((i) => Math.max(...col(q, i).map(Math.abs))) as [number, number];
      expect(top[m[1] === 'A' ? 0 : 1]).toBeLessThan(top[m[1] === 'A' ? 1 : 0]);
    }
  });
});
