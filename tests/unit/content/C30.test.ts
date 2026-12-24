import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C30.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C30';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const ACTS = ['Machining', 'Setting up', 'Ordering'];
/** Overhead of Zest for the month: its fraction of each pool. */
const zest = (q: McqQuestion) => ACTS.reduce((s, a) => s + (at(q, a) * at(q, a, 4)) / (at(q, a, 3) + at(q, a, 4)), 0);
const zestUnits = (q: McqQuestion) => cap(q, /and ([\d,]+) units of Zest/);

describe('C30 activity based costing: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C30.rate-from-a-share-of-overhead': (q) => {
        const uses = (q.prompt.tables?.[0]?.rows[0] ?? []).slice(1).map((x) => n(x));
        const rate = n(answerOf(q));
        // At the right rate, all the uses together cost exactly the stated share.
        expect(uses.reduce((a, u) => a + u * rate, 0)).toBe(((rs(q)[0] ?? NaN) * (pc(q)[0] ?? NaN)) / 100);
        return rate;
      },
      'C30.overhead-per-unit': (q) => zest(q) / zestUnits(q),
      'C30.handling-by-value-of-material': (q) => {
        const [handling = NaN, general = NaN] = rs(q);
        const of = (l: string, c: number) => at(q, 'Units made', c) * at(q, l, c);
        const [m, h] = ['Material per unit', 'Labour hours per unit'] as [string, string];
        return ((handling * of(m, 2)) / (of(m, 1) + of(m, 2)) + (general * of(h, 2)) / (of(h, 1) + of(h, 2))) / at(q, 'Units made', 2);
      },
      'C30.set-ups-worked-back': (q) => {
        const units = cap(q, /made ([\d,]+) units/);
        const s = n(answerOf(q));
        const total = units * cap(q, /taking (\d+)/) * at(q, 'Machining') + cap(q, /placed (\d+)/) * at(q, 'Ordering') + s * at(q, 'Setting up');
        expect(total / units).toBeCloseTo(rs(q)[0] ?? NaN, 9);
        return s;
      },
      'C30.inspections-in-all': (q) => {
        const m = [...q.prompt.text.matchAll(/([\d,]+) units of [PQ] in runs of (\d+)/g)];
        return m.reduce((s, x) => s + (n(x[1]) / n(x[2])) * cap(q, /inspected (\d+)/), 0);
      },
      'C30.cost-per-unit-from-run-size': (q) => {
        // Cost of one whole run, then per unit.
        const [run, lot] = [cap(q, /runs of (\d+)/), cap(q, /lots of (\d+)/)];
        const whole = run * ((rs(q)[0] ?? NaN) + cap(q, /takes (\d+)/) * at(q, 'Machining')) + at(q, 'Setting up') + cap(q, /inspected (\d+)/) * at(q, 'Inspection') + (run / lot) * at(q, 'Dispatch');
        return whole / run;
      },
      'C30.overhead-with-orders-in-each-batch': (q) => {
        const [s = NaN, o = NaN] = pc(q);
        const b = (c: number) => at(q, 'Units made', c) / at(q, 'Units in a batch', c);
        const ord = (c: number) => b(c) * at(q, 'Purchase orders for each batch', c);
        const total = rs(q)[0] ?? NaN;
        const setup = (total * s) / 100 / (b(1) + b(2));
        const order = (total * o) / 100 / (ord(1) + ord(2));
        return (setup + order * at(q, 'Purchase orders for each batch', 2)) / at(q, 'Units in a batch', 2);
      },
      'C30.upkeep-shared-among-activities': (q) => {
        const [a, b, c] = /ratio (\d+) : (\d+) : (\d+)/.exec(q.prompt.text)!.slice(1).map(Number) as [number, number, number];
        const units = cap(q, /runs of (\d+)/) * cap(q, /completed (\d+)/);
        return ((rs(q)[0] ?? NaN) + (rs(q)[1] ?? NaN) * (a / (a + b + c))) / units;
      },
      'C30.cost-after-a-change-of-run-size': (q) => {
        const [v0, n0, v1, n1] = [...q.prompt.text.matchAll(/([\d,]+) units in runs of (\d+)/g)].flatMap((m) => [n(m[1]), n(m[2])]) as [number, number, number, number];
        const [unit, batch, product] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => n(r[1])) as [number, number, number];
        const runCost = batch * n0;
        const designCost = product * v0;
        return (unit * v1 + runCost * (v1 / n1) + designCost) / v1;
      },
      'C30.error-of-a-single-rate': (q) => {
        const total = ACTS.reduce((s, a) => s + at(q, a), 0);
        const present = (total * at(q, 'Machining', 4)) / (at(q, 'Machining', 3) + at(q, 'Machining', 4));
        const by = (present - zest(q)) / zestUnits(q);
        return `Too ${by > 0 ? 'high' : 'low'} by ${inr(by)}`;
      },
      'C30.true-profit-of-a-small-line': (q) => {
        const [price = NaN, material = NaN, labour = NaN] = rs(q);
        const p = price - material - labour - zest(q) / zestUnits(q);
        return `${p > 0 ? 'A profit' : 'A loss'} of ${inr(p)}`;
      },
      'C30.product-charged-too-little': (q) => {
        const [setup = NaN, power = NaN] = rs(q);
        const total = (l: string) => at(q, l, 1) + at(q, l, 2) + at(q, l, 3);
        const short = [1, 2, 3].map((c) => (setup * at(q, 'Set-ups', c)) / total('Set-ups') + (power * at(q, 'Machine hours', c)) / total('Machine hours') - ((setup + power) * at(q, 'Machine hours', c)) / total('Machine hours'));
        const top = short.indexOf(Math.max(...short));
        return `Product ${'PQR'[top]}, by ${inr(short[top] as number)}`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways', () => {
    for (const [id, yes] of [['C30.error-of-a-single-rate', /high/], ['C30.true-profit-of-a-small-line', /profit/]] as const) {
      const count = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => yes.test(a)).length;
      expect(count, id).toBeGreaterThan(50);
      expect(count, id).toBeLessThan(150);
    }
  });

  it('the single-rate slip is what one rate would give', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C30.overhead-per-unit', seed);
      const slip = q.errors.find((e) => e.key)!;
      const total = ACTS.reduce((s, a) => s + at(q, a), 0);
      const hours = at(q, 'Machining', 3) + at(q, 'Machining', 4);
      expect(n(q.options.find((o) => o.id === slip.value)?.text)).toBeCloseTo((total / hours) * (at(q, 'Machining', 4) / zestUnits(q)), -0.5);
    }
  });

  it('keyed levels and drivers agree with what the words say', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C30.level-of-an-activity', seed);
      const t = q.prompt.text;
      const want = /each refrigerator|one plate|every pressure/i.test(t) ? 'Unit' : /tank|one lot|each run|finished lot/i.test(t) ? 'Batch' : /one model|scooter|one kind/.test(t) ? 'Product' : 'Facility';
      expect(answerOf(q), t).toBe(`${want} level`);
      // A measure is named as the measure: the customer or the product costed is not what the sentence is about.
      const term = build<McqQuestion>(templates, 'C30.name-the-term', seed);
      expect(/^(The (number|hours|units|floor space) .*|The hours .*)settle/.test(term.prompt.text), term.prompt.text).toBe(/cost driver$/.test(answerOf(term)));
      const k = build<McqQuestion>(templates, 'C30.kind-of-driver', seed);
      const time = /hours to reset|for each hour|minutes/.test(k.prompt.text);
      expect(answerOf(k) === 'Duration driver', k.prompt.text).toBe(time);
    }
  });
});
