import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K27.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K27';
import { build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const plain = (x: number) => (Math.round(x * 1e6) / 1e6).toLocaleString('en-IN');
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));

/** Budget, rate, batches allowed and run, amount spent. */
const batches = (q: McqQuestion) => {
  const [budget = NaN, spent = NaN] = rs(q);
  const rate = budget / cap(q, /for (\d+) batches/);
  return { rate, spent, allowed: cap(q, /month ([\d,]+) units were/) / cap(q, /batches of ([\d,]+) units/), run: cap(q, /units were made in (\d+)/) };
};

describe('K27 cost variances in depth: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K27.month-against-the-wrong-budget': (q) => {
        // The report, less the part that comes from the change in output.
        const [price = NaN] = rs(q);
        const [kg, made, plan] = [cap(q, /needs (\d+) kg/), cap(q, /made ([\d,]+)\. They/), cap(q, /planned ([\d,]+) units/)];
        return say(directed(q)[0]! - (plan - made) * kg * price);
      },
      'K27.overrun-behind-a-steady-variance': (q) => {
        const [v = NaN, rate = NaN] = rs(q);
        const allowed = cap(q, /to ([\d,]+) in September/) * cap(q, /should take (\d+) hours/);
        return ((allowed + v / rate) / allowed - 1) * 100;
      },
      'K27.cost-of-a-substitution': (q) => {
        const [cost = NaN, dear = NaN, cheap = NaN] = rs(q);
        const [moved, short] = [cap(q, /short, ([\d,]+) kg/), cap(q, /output was ([\d,]+) kg/)];
        // Lost output, turned back into input.
        const input = short / (1 - pc(q)[0]! / 100);
        return say(moved * dear - moved * cheap - input * cost);
      },
      'K27.yield-that-a-cheaper-mix-needs': (q) => {
        const [dear = NaN, cheap = NaN] = rs(q);
        const [a = NaN, b = NaN, c = NaN, d = NaN] = pc(q);
        const each = (a * dear + b * cheap) / cap(q, /yields (\d+) kg/);
        return (c * dear + d * cheap) / each;
      },
      'K27.input-of-the-other-material': (q) => {
        const [dear = NaN, cheap = NaN] = rs(q);
        const [a = NaN, , loss = NaN] = pc(q);
        const avg = (a / 100) * dear + (1 - a / 100) * cheap;
        const allowed = (cap(q, /output of ([\d,]+) kg/) / (1 - loss / 100)) * avg;
        return plain((allowed - directed(q)[0]!) / avg - cap(q, /kg, ([\d,]+) kg of/));
      },
      'K27.overtime-in-the-rate-variance': (q) => {
        // All pay, less what the same hours would have cost at the usual pay.
        const [rate = NaN] = rs(q);
        const [all, over] = [cap(q, /worked ([\d,]+) hours/), cap(q, /For ([\d,]+) of them/)];
        const times = /twice/.test(q.prompt.text) ? 2 : 1.5;
        return rupee((all - over) * rate + over * rate * times - all * rate);
      },
      'K27.gang-hours-that-use-up-the-saving': (q) => {
        const cost = (col: number) => ['Skilled', 'Semi-skilled', 'Helpers'].reduce((s, g) => s + n(cellOf(q, g, col)) * n(cellOf(q, g, 3)), 0);
        const [hours, idle] = [cap(q, / (\d+) hours\. A cheaper/), cap(q, /also for (\d+) hours/)];
        // The money left after the idle hours have been paid.
        return plain((hours * cost(1) - idle * cost(2)) / cost(2));
      },
      'K27.cost-variance-by-batches': (q) => {
        const b = batches(q);
        return say(b.run * b.rate - b.spent + (b.allowed - b.run) * b.rate);
      },
      'K27.effect-of-the-batch-size': (q) => {
        const b = batches(q);
        return say(b.allowed * b.rate - b.spent - (b.run * b.rate - b.spent));
      },
      'K27.expected-cost-of-looking': (q) => {
        const [look = NaN, repair = NaN] = rs(q);
        const [all, bad] = [cap(q, /into (\d+) usage/), cap(q, /in (\d+) of them/)];
        // The cost of all past cases, spread over them.
        return rupee((all * look + bad * repair) / all);
      },
      'K27.most-worth-paying-for-a-look': (q) => {
        const [monthly = NaN, repair = NaN] = rs(q);
        const [p = NaN, d = NaN] = pc(q).map((x) => x / 100);
        const loss = monthly * cap(q, /for (\d+) months/);
        // Leaving alone, less the expected cost of a visit without a fee.
        return rupee(p * loss - (p * d * repair + p * (1 - d) * loss));
      },
      'K27.where-the-first-hour-pays': (q) => {
        const rows = q.prompt.tables![0]!.rows.map(([name, a, c, h]) => ({ name: name!, x: (n(a) * n(c)) / 100 / n(h) }));
        return rows.sort((a, b) => b.x - a.x)[0]!.name;
      },
      'K27.upper-limit-in-rupees': (q) => {
        const k = /more than two/.test(q.prompt.text) ? 2 : 3;
        const rate = rs(q)[0]!;
        return rupee(cap(q, /takes (\d+) labour/) * rate + k * cap(q, /deviation of (\d+) hours/) * rate);
      },
      'K27.limit-for-the-mean-of-a-sample': (q) => {
        const [mean = NaN, dev = NaN] = rs(q);
        const k = /at two/.test(q.prompt.text) ? 2 : 3;
        return rupee(mean + Math.sqrt((k * k * dev * dev) / cap(q, /\*\*(\d+) units/)));
      },
      'K27.cost-of-false-alarms': (q) => {
        const [narrow = NaN, wide = NaN] = pc(q);
        const all = cap(q, /follows ([\d,]+) variances/) * cap(q, /in (\d+) months/);
        return rupee(((all * narrow) / 100) * rs(q)[0]! - ((all * wide) / 100) * rs(q)[0]!);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the report on the wrong budget really holds the figure that it shows', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'K27.month-against-the-wrong-budget', seed);
      expect((cap(q, /against the ([\d,]+) kg of the plan/) - cap(q, /They took ([\d,]+) kg/)) * rs(q)[0]!).toBe(directed(q)[0]);
    }
  });
});
