import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T21.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/T/T21';
import { build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c: number) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pcts = (q: McqQuestion) => [...q.prompt.text.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1]));

describe('T21 productivity: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T21.output-for-a-labour-hour': (q) => cap(q, /makes ([\d,]+)/) / cap(q, /has (\d+)/) / cap(q, /of (\d+) working/) / cap(q, /with (\d+) hours/),
      'T21.rise-that-pays-for-higher-wages': (q) => {
        const [pay, cost] = pcts(q) as [number, number];
        const rise = (100 * (pay - cost)) / (100 + cost);
        // At this rise, the labour cost of a piece grows by exactly the allowed rate.
        expect((1 + pay / 100) / (1 + rise / 100)).toBeCloseTo(1 + cost / 100, 10);
        return rise;
      },
      'T21.output-and-hours-both-change': (q) => {
        const [a, b] = [...q.prompt.text.matchAll(/(rises|falls) by (\d+)%/g)].map((m) => 100 + (m[1] === 'rises' ? 1 : -1) * Number(m[2]));
        const x = (100 * (a! - b!)) / b!;
        return `It ${x > 0 ? 'rises' : 'falls'} by ${toDecimals(Math.abs(x), 1)}%`;
      },
      'T21.index-against-the-base-year': (q) => {
        const [[o0, h0], [o1, h1]] = [col(q, 1), col(q, 2)] as [[number, number], [number, number]];
        return (100 * (o1 / h1)) / (o0 / h0);
      },
      'T21.index-without-the-rise-in-prices': (q) => {
        const [[s0, h0], [s1, h1]] = [col(q, 1), col(q, 2)] as [[number, number], [number, number]];
        // The other way round: bring the base year to new prices.
        const up = s0 * (1 + pcts(q)[0]! / 100);
        return (100 * (s1 / h1)) / (up / h0);
      },
      'T21.output-due-to-higher-productivity': (q) => {
        const [o0, h0, o1, h1] = [...q.prompt.text.matchAll(/([\d,]+) (?:[a-z]+ in|in|labour hours|hours)/g)].map((m) => n(m[1])) as [number, number, number, number];
        return o1 - (h1 * o0) / h0;
      },
      'T21.productivity-of-all-inputs': (q) => (cap(q, /makes ([\d,]+)/) * rs(q)[0]!) / add(col(q, 1)),
      'T21.value-added-for-a-rupee-of-wages': (q) => {
        const [sales, mat, serv, wages] = rs(q) as [number, number, number, number];
        return sales / wages - (mat + serv) / wages;
      },
      'T21.which-productivity-fell-most': (q) => {
        const [a, b] = [col(q, 1), col(q, 2)];
        const p = [1, 2, 3, 4].map((i) => b[0]! / b[i]! / (a[0]! / a[i]!));
        return `That of ${['labour', 'material', 'energy', 'machines and buildings'][p.indexOf(Math.min(...p))]!}`;
      },
      'T21.index-of-total-productivity': (q) => {
        const [p, a, b] = [col(q, 1), col(q, 2), col(q, 3)];
        const of = (y: number[]) => (y[0]! * p[0]!) / (y[1]! * p[1]! + y[2]! * p[2]!);
        return (100 * of(b)) / of(a);
      },
      'T21.performance-of-a-worker': (q) => {
        const free = cap(q, /present for (\d+)/) - cap(q, /of which ([\d.]+)/);
        return (100 * cap(q, /made (\d+)/)) / ((free * 60) / cap(q, /is (\d+) minutes/));
      },
      'T21.use-of-paid-or-worked-hours': (q) => {
        const all = cap(q, /employs (\d+)/) * cap(q, /for (\d+) days/) * 8;
        const base = q.prompt.text.includes('**really worked**') ? all - 8 * cap(q, /(\d+) working days/) - cap(q, /idle for ([\d,]+)/) : all;
        return (100 * cap(q, /made ([\d,]+)/) * cap(q, /for one is ([\d.]+)/)) / base;
      },
      'T21.three-rates-in-one': (q) => {
        const [a, b, p] = pcts(q) as [number, number, number];
        const present = 100 - a;
        return ((present - (present * b) / 100) * p) / 100;
      },
      'T21.output-with-a-faster-machine': (q) => {
        const time = cap(q, /runs for (\d+)/) / (1 + pcts(q)[0]! / 100) + cap(q, /works for (\d+)/);
        const out = (cap(q, /open for (\d+)/) * cap(q, /days of (\d+)/) * 60) / time;
        expect(Math.abs(out - Math.round(out))).toBeLessThan(1e-6);
        return out;
      },
      'T21.output-with-a-slower-operator': (q) => {
        const [plant, down] = pcts(q) as [number, number];
        const time = cap(q, /runs for (\d+)/) + (100 * cap(q, /works for (\d+)/)) / (100 - down);
        const out = (cap(q, /open for (\d+)/) * cap(q, /days of (\d+)/) * 0.6 * plant) / time;
        expect(Math.abs(out - Math.round(out))).toBeLessThan(1e-6);
        return out;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each input is the weakest one at times', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'T21.which-productivity-fell-most', s);
      seen.add(q.options.find((o) => o.id === q.answer)!.text);
    }
    expect(seen.size).toBe(4);
  });
});
