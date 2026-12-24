import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C44.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C44';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const whole = (x: number) => Math.round(x).toLocaleString('en-IN');
const rate = (x: number) => `${toDecimals(x, 2)}%`;
/** A column of the printed table as numbers. */
const col = (q: McqQuestion, i: number) => q.prompt.tables![0]!.rows.map((r) => n(r[i]!.replace('%', '')));

describe('C44 forecasts, budgets and the budget process: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C44.forecast-of-a-quarter': (q) => {
        // Last year's quarter, raised by the growth.
        const [growth = NaN, share = NaN] = pc(q);
        const old = (cap(q, /sold ([\d,]+) /) * share) / 100;
        return whole(old + (old * growth) / 100);
      },
      'C44.size-of-a-forecast-error': (q) => rate(Math.abs(cap(q, /sales of ([\d,]+) /) / cap(q, /and sold ([\d,]+)\./) - 1) * 100),
      'C44.estimates-of-the-sales-staff': (q) => {
        // The estimates less what past experience takes off.
        const [said, usual] = [col(q, 1), col(q, 2)];
        return whole(said.reduce((s, x, i) => s + x - (x * (100 - usual[i]!)) / 100, 0));
      },
      'C44.forecast-from-the-average-rise': (q) => {
        const y = col(q, 1);
        const rises = [y[1]! - y[0]!, y[2]! - y[1]!, y[3]! - y[2]!];
        return whole(y[3]! + (rises[0]! + rises[1]! + rises[2]!) / 3);
      },
      'C44.gap-between-forecast-and-target': (q) => {
        // Profit at the forecast, and what is missing.
        const [profit = NaN, c = NaN, fixed = NaN] = rs(q);
        return whole((profit - (cap(q, /is ([\d,]+) [a-z]/) * c - fixed)) / c);
      },
      'C44.budget-with-two-key-factors': (q) => {
        // The year at full demand, less what the shortage costs.
        const [sell, m] = [cap(q, /can sell ([\d,]+) /), cap(q, /first (\d+) months/)];
        return whole(12 * sell - m * (sell - cap(q, /only ([\d,]+) kg/) / cap(q, /needs (\d+) kg/)));
      },
      'C44.growth-shown-by-a-quarter': (q) => rate((cap(q, /this year ([\d,]+) were/) / ((cap(q, /sold ([\d,]+) /) * pc(q)[0]!) / 100) - 1) * 100),
      'C44.expected-sales-of-three-cases': (q) => {
        // Each case after the rival, weighed by its chance.
        const [units, chance] = [col(q, 1), col(q, 2)];
        const left = 1 - pc(q)[0]! / 100;
        return whole(units.reduce((s, x, i) => s + (x * left * chance[i]!) / 100, 0));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the sales staff hold both hopeful and careful people, as the text says', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const usual = col(build<McqQuestion>(templates, 'C44.estimates-of-the-sales-staff', seed), 2);
      expect(Math.min(...usual), `seed ${seed}`).toBeLessThan(100);
      expect(Math.max(...usual), `seed ${seed}`).toBeGreaterThan(100);
    }
  });

  it('the three cases are the sales of the firm, and not of the whole market', () => {
    for (let seed = 1; seed <= 100; seed++) expect(build<McqQuestion>(templates, 'C44.expected-sales-of-three-cases', seed).prompt.text).toMatch(/forecasts its own sales of/);
  });
});
