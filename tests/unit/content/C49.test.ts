import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C49.pack';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C49';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const said = (x: number) => `${inr(x)} ${x > 0 ? 'favourable' : 'adverse'}`;

describe('C49 responsibility centres and reports: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C49.controllable-cost-in-total': (q) => {
        const all = (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + n(r[1]), 0);
        return all - at(q, 'Salary of the foreman') - at(q, 'Share of factory rent') - at(q, 'Depreciation of machines');
      },
      'C49.cost-against-the-allowance': (q) => {
        const [variable = NaN, fixed = NaN, actual = NaN] = rs(q);
        const perUnit = variable / cap(q, /for ([\d,]+) units\. The shop/);
        return said(perUnit * cap(q, /shop packed ([\d,]+)/) - (actual - fixed));
      },
      'C49.controllable-contribution-of-a-branch': (q) => at(q, 'Sales') - (at(q, 'Variable cost') + at(q, 'Staff and local advertising (fixed)')),
      'C49.controllable-variance-of-a-foreman': (q) => {
        // Line by line: allowance per planned unit × units made, or the fixed amount.
        const [plan, made] = [cap(q, /was for ([\d,]+) units/), cap(q, /and ([\d,]+) units were made/)];
        let total = 0;
        for (const r of q.prompt.tables?.[0]?.rows ?? []) {
          if (/rent/.test(r[0] ?? '')) continue;
          const b = n(r[1]);
          total += (/\(variable\)/.test(r[0] ?? '') ? (b / plan) * made : b) - n(r[2]);
        }
        return said(Math.round(total));
      },
      'C49.variance-missing-from-a-report': (q) => {
        // Actual cost of the other lines first, then of the assembly shop.
        let rest = rs(q)[0] ?? NaN;
        let budget = NaN;
        for (const r of q.prompt.tables?.[0]?.rows ?? []) {
          if (r[2] === '?') budget = n(r[1]);
          else rest -= n(r[1]) + (/adverse/.test(r[2] ?? '') ? 1 : -1) * n(r[2]);
        }
        return said(budget - rest);
      },
      'C49.manager-who-did-best': (q) => {
        const beat = [1, 2, 3].map((c) => at(q, 'Contribution', c) - at(q, 'Local fixed cost', c) - at(q, 'Budgeted controllable contribution', c));
        const top = Math.max(...beat);
        return `Branch ${'ABC'[beat.indexOf(top)]}, ${inr(top)} above budget`;
      },
      'C49.effect-of-a-local-campaign': (q) => {
        const [v = NaN, , up = NaN] = pc(q);
        const [sales = NaN, cost = NaN] = rs(q);
        const before = (sales * (100 - v)) / 100;
        const after = (((sales * (100 + up)) / 100) * (100 - v)) / 100 - cost;
        return `${after > before ? 'Rises' : 'Falls'} by ${inr(after - before)}`;
      },
      'C49.extra-cost-that-stays-with-the-foreman': (q) => {
        const [wage = NaN, cost = NaN, scrap = NaN] = rs(q);
        return at(q, 'Work wrongly planned by the foreman') * wage * 0.5 + at(q, 'Careless work in the assembly shop') * cost - at(q, 'Careless work in the assembly shop') * scrap;
      },
      'C49.material-variance-for-the-foreman': (q) => {
        const p = rs(q)[0] ?? NaN;
        const allowed = cap(q, /and ([\d,]+) units were made/) * cap(q, /should take (\d+) kg/) * p;
        return said(allowed - (cap(q, /shop used ([\d,]+) kg/) - cap(q, /Of these, ([\d,]+) kg/)) * p);
      },
      'C49.variance-after-corrections': (q) => {
        const [budget = NaN, actual = NaN, wages = NaN, bill = NaN, back = NaN, office = NaN] = rs(q);
        return said(budget - (actual - wages + bill - back - office));
      },
      'C49.sales-for-a-segment-margin': (q) => {
        const sales = n(answerOf(q));
        const [want = NaN, local = NaN, set = NaN] = rs(q);
        const [v = NaN, comm = NaN] = pc(q);
        expect(sales - (sales * v) / 100 - (sales * comm) / 100 - local - set).toBeCloseTo(want, 4);
        return sales;
      },
      'C49.charge-for-a-service-department': (q) => {
        const [fixed = NaN, v = NaN] = rs(q);
        const ready = [1, 2].map((c) => at(q, 'Asked to have ready', c)) as [number, number];
        const chargeB = (fixed * ready[1]) / (ready[0] + ready[1]) + v * at(q, 'Used in June', 2);
        return fixed + v * (at(q, 'Used in June', 1) + at(q, 'Used in June', 2)) - chargeB;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('directed answers go both ways', () => {
    const ids: [string, RegExp][] = [['C49.cost-against-the-allowance', /fav/], ['C49.controllable-variance-of-a-foreman', /fav/], ['C49.variance-missing-from-a-report', /fav/], ['C49.effect-of-a-local-campaign', /Rises/], ['C49.material-variance-for-the-foreman', /fav/], ['C49.variance-after-corrections', /fav/]];
    for (const [id, yes] of ids) {
      const hits = Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => yes.test(a)).length;
      expect(hits, id).toBeGreaterThan(40);
      expect(hits, id).toBeLessThan(170);
    }
  });

  it('a statement to be judged true or false can be read by itself', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const text = build<TfQuestion>(templates, 'C49.tf-responsibility-accounting', seed).prompt.text;
      expect(text.split('\n').at(-1)).not.toMatch(/^(It|Its|They|The centres) /);
    }
  });
});
