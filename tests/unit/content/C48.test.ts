import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C48.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C48';
import { answerOf, at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Total time by adding up doublings, without logs. */
function total(first: number, units: number, rate: number): number {
  let avg = first;
  for (let x = 1; x < units; x *= 2) avg = (avg * rate) / 100;
  return avg * units;
}
const num = (q: McqQuestion, re: RegExp) => cap(q, re);
const r0 = (q: McqQuestion) => pc(q)[0] ?? NaN;
const made = (q: McqQuestion, verb: string) => (new RegExp(`has ${verb} one`).test(q.prompt.text) ? 1 : num(q, new RegExp(`has ${verb} (\\d+)`)));

describe('C48 learning curve: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C48.average-time-after-doublings': (q) => {
        const x = num(q, /each of the first (\d+)/);
        return total(num(q, /took ([\d,]+) hours/), x, r0(q)) / x;
      },
      'C48.total-time-for-an-order': (q) => total(num(q, /take ([\d,]+) hours/), num(q, /order for (\d+)/), r0(q)),
      'C48.hours-of-a-repeat-order': (q) => {
        const [f, m] = [num(q, /took ([\d,]+) hours/), made(q, 'made')];
        return total(f, m + num(q, /these (\d+) take/), r0(q)) - total(f, m, r0(q));
      },
      'C48.hours-once-learning-has-stopped': (q) => {
        const [f, last] = [num(q, /took ([\d,]+) hours/), num(q, /up to unit (\d+)/)];
        const k = Number(/× (0\.\d+)\.$/.exec(q.conventions[1] ?? '')?.[1]);
        // The factor printed in the question is the true one.
        expect(k).toBeCloseTo((last - 1) ** Math.log2(r0(q) / 100), 4);
        return (total(f, last, r0(q)) - Math.round(f * k * (last - 1))) * num(q, /will the (\d+) units/);
      },
      'C48.total-time-from-the-index': (q) => {
        const x = num(q, /for the first (\d+)\?/);
        const [, b, k] = /power −([\d.]+) as ([\d.]+)\.$/.exec(q.conventions[1] ?? '') ?? [];
        expect(Number(b)).toBeCloseTo(-Math.log2(r0(q) / 100), 3);
        expect(Math.abs(Number(k) - x ** -Number(b))).toBeLessThan(0.0015);
        return x * Number(k) * num(q, /took ([\d,]+) hours/);
      },
      'C48.hours-of-units-in-between': (q) => {
        const [x1, x2] = [num(q, /units (\d+) to/) - 1, num(q, /units \d+ to (\d+)/)];
        const b = Math.log2(r0(q) / 100);
        const factor = (x: number) => Number(new RegExp(`(?:Take|and) ${x} (?:to this power )?as (0\\.\\d+)`).exec(q.conventions[1] ?? '')?.[1]);
        for (const x of [x1, x2]) expect(Math.abs(factor(x) - x ** b)).toBeLessThan(0.00051);
        return num(q, /took ([\d,]+) hours/) * (x2 * factor(x2) - x1 * factor(x1));
      },
      'C48.labour-and-overhead-of-more-units': (q) => {
        const [f, m] = [num(q, /took ([\d,]+) hours/), made(q, 'made')];
        const more = /will one more/.test(q.prompt.text) ? 1 : num(q, /will (\d+) more/);
        const [mat = NaN, w = NaN, v = NaN] = rs(q);
        const h = total(f, m + more, r0(q)) - total(f, m, r0(q));
        return more * mat + h * w + h * v;
      },
      'C48.price-to-quote-for-a-repeat-order': (q) => {
        const [f, m] = [num(q, /took ([\d,]+) hours/), made(q, 'delivered')];
        const more = /for one more/.test(q.prompt.text) ? 1 : num(q, /price for (\d+) more/);
        const h = total(f, m + more, r0(q)) - total(f, m, r0(q));
        const cost = more * at(q, 'Material for each unit') + h * at(q, 'Wages and variable overhead for each labour hour') + at(q, 'Fixed cost caused by this order');
        return cost + (cost * (pc(q)[1] ?? NaN)) / 100;
      },
      'C48.rate-from-two-averages': (q) => {
        const [a, x, b, y] = [num(q, /needed ([\d,]+) hours/), num(q, /first (\d+) [a-z]/), num(q, /and ([\d,]+) hours/), num(q, /first (\d+) together/)];
        expect(y).toBe(2 * x);
        return (100 * (b / y)) / (a / x);
      },
      'C48.rate-from-the-second-unit': (q) => {
        const [a, b] = [num(q, /took ([\d,]+) hours/), num(q, /itself, ([\d,]+) hours/)];
        return (100 * ((a + b) / 2)) / a;
      },
      'C48.units-until-a-target-average': (q) => {
        let [avg, x] = [num(q, /average of ([\d,]+) hours/), made(q, 'made')];
        const goal = num(q, /down to ([\d,]+) hours/);
        for (let i = 0; i < 9 && avg > goal + 1e-6; i++) { avg = (avg * r0(q)) / 100; x *= 2; }
        expect(avg).toBeCloseTo(goal, 6);
        return x;
      },
      'C48.next-order-from-past-hours': (q) => {
        const [a, b, x, z] = [num(q, /April 2026 in ([\d,]+) hours/), num(q, /May 2026 in ([\d,]+) hours/), num(q, /made (\d+)/), num(q, /another (\d+)/)];
        const rate = (a + b) / 2 / a;
        expect(z).toBe(2 * x);
        return 4 * x * (a / x) * rate * rate - a - b;
      },
      'C48.one-team-or-two': (q) => {
        const [f, all, t] = [num(q, /needs ([\d,]+) hours/), num(q, /order for (\d+)/), /two new teams/.test(q.prompt.text) ? 2 : 4];
        return t * total(f, all / t, r0(q)) - total(f, all, r0(q));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('reasons in the sorting questions do not claim that a wrong label fits', () => {
    for (const id of ['C48.why-does-this-cost-per-unit-move', 'C48.where-does-learning-hold'])
      for (let seed = 1; seed <= 40; seed++)
        for (const e of build<McqQuestion>(templates, id, seed).errors) expect(e.why, id).toMatch(/^That is so when /);
  });

  it('a true-or-false statement that depends on the model names it', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const text = build(templates, 'C48.tf-learning-curve', seed).prompt.text;
      if (!/second unit takes/.test(text)) continue;
      seen++;
      expect(text).toContain('cumulative average time model');
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('every figure question names the cumulative average time model', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq'))
      for (let seed = 1; seed <= 30; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        if (/learning (curve|rate)/.test(q.prompt.text) && /hours$/.test(answerOf(q)) && !/what-goes-wrong/.test(t.id)) expect(q.conventions.join(' '), q.id).toMatch(/cumulative average time model/);
      }
  });
});
