import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D03.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D03';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, numbers, rowsOf } from './D01.kit';

/** Chances by filling a table trial by trial: put[i] is the chance of i successes so far. */
const pile = (steps: number, chance: (done: number, step: number) => number): number[] => {
  let put = [1];
  for (let s = 0; s < steps; s++) {
    const next = Array.from({ length: put.length + 1 }, () => 0);
    put.forEach((x, i) => { next[i]! += x * (1 - chance(i, s)); next[i + 1]! += x * chance(i, s); });
    put = next;
  }
  return put;
};
/** The area under the normal curve from 0 to z, by Simpson’s rule. */
const area = (z: number) => {
  const f = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  let s = f(0) + f(z);
  for (let i = 1; i < 200; i++) s += f((z * i) / 200) * (i % 2 ? 4 : 2);
  return (s * z) / 600;
};

describe('D03 processing and distributions: templates', () => {
  const figures = {
    'D03.total-of-one-head': (q: McqQuestion) => rowsOf(q).filter((r) => `“${r[1]}”` === /“[^”]+”/.exec(q.prompt.text)![0]).reduce((s, r) => s + n(r[2]), 0),
    'D03.binomial-chance': (q: McqQuestion) => pile(cap(q, /^Each of (\d)/), () => cap(q, /chance of (0\.\d)/))[cap(q, /exactly (\d)/)]!,
    'D03.spread-of-a-count': (q: McqQuestion) => {
      const [many, pc] = [cap(q, /has ([\d,]+) /), cap(q, /of (\d+)%/)];
      return Math.sqrt(many * pc * (100 - pc)) / 100;
    },
    'D03.first-success-at-the-kth-trial': (q: McqQuestion) => pile(cap(q, /number (\d)/) - 1, () => cap(q, /chance of (0\.\d)/))[0]! * cap(q, /chance of (0\.\d)/),
    'D03.poisson-chance': (q: McqQuestion) => {
      const [m, more, e] = [cap(q, /average of ([\d.]+) a/), cap(q, /more than (\d)/), Number(/as (0\.\d+)\./.exec(q.conventions.join(' '))![1])];
      expect(Math.exp(-m)).toBeCloseTo(e, 4);
      return 1 - e * (1 + m + (more === 2 ? m ** 2 / 2 : 0));
    },
    'D03.sample-without-putting-back': (q: McqQuestion) => {
      const [all, wrong, draws] = numbers(q) as [number, number, number];
      return pile(draws, (done, step) => (wrong - done) / (all - step))[/none of them/.test(q.prompt.text) ? 0 : 1]!;
    },
    'D03.share-beyond-a-value': (q: McqQuestion) => {
      const xs = numbers(q) as [number, number, number];
      const z = (xs.at(-1)! - xs[0]) / xs[1];
      const a = Math.round(area(z) * 10_000) / 100;
      return /more than/.test(q.prompt.text) ? 50 - a : 2 * a;
    },
  };
  templateSuite(templates, { atLeast: 22, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('every chance offered lies between 0 and 1', () => {
    for (const id of ['D03.binomial-chance', 'D03.first-success-at-the-kth-trial', 'D03.poisson-chance', 'D03.sample-without-putting-back']) {
      for (let seed = 1; seed <= 200; seed++) for (const o of build<McqQuestion>(templates, id, seed).options) expect(n(o.text) > 0 && n(o.text) < 1, `${id} ${seed}: ${o.text}`).toBe(true);
    }
  });

  it('asks for every function, use and distribution', () => {
    for (const [id, many] of [['D03.which-way-of-processing', 4], ['D03.which-function-of-processing', 7], ['D03.which-use-in-finance', 6], ['D03.which-distribution-of-counts', 4], ['D03.which-distribution-of-measures', 6]] as const) {
      expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(many);
    }
  });

  it('one name for each trade comes before the grouping by trade', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D03.order-of-processing-steps', seed);
      const line = Object.fromEntries([...q.prompt.text.matchAll(/^([PQRS])\. (.+)$/gm)].map((m) => [m[1], m[2]!]));
      const order = answerOf(q).split(', ').map((l) => line[l]!);
      const [name, group] = [order.findIndex((s) => /^Give each trade one name/.test(s)), order.findIndex((s) => /^Group the members/.test(s))];
      expect(q.prompt.text).not.toMatch(/too few digits/);
      if (name >= 0 && group >= 0) { seen++; expect(name).toBeLessThan(group); }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('900 hours too many explain the wages that are too high', () => {
    const texts = templates.flatMap((t) => Array.from({ length: 60 }, (_, i) => build<McqQuestion>(templates, t.id, i + 1).prompt.text)).filter((s) => /1,000 hours in place of 100/.test(s));
    expect(texts.length).toBeGreaterThan(0);
    for (const s of texts) {
      const [wrong, right] = [...s.matchAll(/₹ ([\d.]+) lakh/g)].map((m) => Number(m[1])) as [number, number];
      expect(((wrong - right) * 100_000) / 900).toBeCloseTo(100, 6);
    }
  });
});
