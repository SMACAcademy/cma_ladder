import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C43.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C43';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
/** The variance list as a record. */
const lines = (q: McqQuestion) =>
  Object.fromEntries(q.prompt.tables![0]!.rows.map(([name, x]) => [name!, (/adverse$/.test(x!) ? -1 : 1) * n(x!.replace(/ .*$/, ''))]));
const add = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
const good = (o: Record<string, number>) => Object.values(o).filter((x) => x > 0).reduce((a, b) => a + b, 0);
const bad = (o: Record<string, number>) => Object.values(o).filter((x) => x < 0).reduce((a, b) => a - b, 0);

describe('C43 reconciling profit and reading variances: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C43.actual-profit': (q) => rupee(rs(q)[0]! + good(lines(q)) - bad(lines(q))),
      'C43.profit-on-actual-sales-at-standard-cost': (q) => {
        // Budgeted profit with the two sales variances.
        const [bp = NaN, c = NaN, ap = NaN] = rs(q);
        const [b, s] = [cap(q, /budgeted ([\d,]+) /), cap(q, /sold ([\d,]+) at/)];
        return rupee(b * (bp - c) + (s - b) * (bp - c) + s * (ap - bp));
      },
      'C43.total-of-the-cost-variances': (q) => {
        const [a = NaN, b = NaN, c = NaN, spent = NaN] = rs(q);
        const made = cap(q, /made ([\d,]+), and/);
        return say(made * a + made * b + made * c - spent);
      },
      'C43.each-variance-once': (q) => say(lines(q)['Material cost']! + lines(q)['Labour cost']!),
      'C43.actual-profit-under-marginal-costing': (q) => {
        const l = lines(q);
        // Actual contribution less actual fixed overheads.
        return rupee(rs(q)[0]! + add(l) - l['Fixed overhead expenditure']! - (rs(q)[1]! - l['Fixed overhead expenditure']!));
      },
      'C43.margin-volume-under-the-other-system': (q) => say(directed(q)[0]! + directed(q)[1]!),
      'C43.the-missing-variance': (q) => say(rs(q)[1]! - (rs(q)[0]! + good(lines(q)) - bad(lines(q)))),
      'C43.gain-from-an-investigation': (q) => {
        // Two outcomes, each with its chance.
        const [monthly = NaN, look = NaN, repair = NaN] = rs(q);
        const p = pc(q)[0]! / 100;
        return rupee(p * (monthly * cap(q, /for (\d+) months/) - repair - look) + (1 - p) * -look);
      },
      'C43.budgeted-profit-from-a-mixed-list': (q) => {
        const l = lines(q);
        // The parts agree with their totals, and only the totals are used.
        expect(l['Material price']! + l['Material usage']!).toBe(l['Material cost']);
        expect(l['Labour rate']! + l['Labour efficiency']!).toBe(l['Labour cost']);
        expect(l['Fixed overhead efficiency']! + l['Fixed overhead capacity']!).toBe(l['Fixed overhead volume']);
        return rupee(rs(q)[0]! - ['Sales price', 'Sales margin volume', 'Material cost', 'Labour cost', 'Fixed overhead expenditure', 'Fixed overhead volume'].reduce((s, k) => s + l[k]!, 0));
      },
      'C43.units-sold-from-the-profit': (q) => {
        const planned = cap(q, /on ([\d,]+) /);
        const margin = rs(q)[0]! / planned;
        const volume = rs(q)[1]! - rs(q)[0]! - directed(q)[0]! - directed(q)[1]!;
        return (planned + volume / margin).toLocaleString('en-IN');
      },
      'C43.actual-cost-from-the-variances': (q) => rupee(cap(q, /and ([\d,]+) were made/) * rs(q)[0]! - good(lines(q)) + bad(lines(q))),
      'C43.net-effect-of-a-decision': (q) => {
        // What was paid against what the good material and the usual hours would have cost.
        const [cheap = NaN, std = NaN, wage = NaN, vo = NaN] = rs(q);
        const [kg, waste, hours] = [cap(q, /bought ([\d,]+) kg/), cap(q, /to (\d+) kg of extra/), cap(q, /and (\d+) extra labour/)];
        return say((kg - waste) * std - kg * cheap - hours * wage - hours * vo);
      },
      'C43.chance-that-makes-it-worthwhile': (q) => {
        const [look = NaN, repair = NaN, monthly = NaN] = rs(q);
        return `${toDecimals((look / (monthly * cap(q, /for (\d+) months/) - repair)) * 100, 2)}%`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('an overhead volume variance has the direction of the change in output', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C43.actual-cost-from-the-variances', seed);
      expect(lines(q)['Fixed overhead volume']! > 0).toBe(cap(q, /and ([\d,]+) were made/) > cap(q, /unit\. ([\d,]+) units were/));
    }
  });

  it('extra hours for the same output cost no fixed overheads, and the option that counts them is explained', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C43.net-effect-of-a-decision', seed);
      const slip = q.errors.find((e) => e.mistake === 'Counted the fixed overhead efficiency variance alone.');
      if (!slip) continue;
      seen += 1;
      const value = (id: unknown) => {
        const m = /₹ ([\d,]+) (adverse|favourable)/.exec(q.options.find((o) => o.id === id)!.text)!;
        return (m[2] === 'adverse' ? -1 : 1) * n(m[1]);
      };
      expect(value(q.answer) - value(slip.value)).toBe(cap(q, /and (\d+) extra labour/) * rs(q)[4]!);
    }
    expect(seen).toBeGreaterThan(50);
  });

  it('where volume and cost lines are mixed, a wrong direction is explained by the profit', () => {
    for (const id of ['C43.the-missing-variance', 'C43.each-variance-once', 'C43.net-effect-of-a-decision'])
      for (let seed = 1; seed <= 60; seed++) expect(JSON.stringify(build<McqQuestion>(templates, id, seed).errors)).not.toMatch(/Actual above standard/);
  });
});
