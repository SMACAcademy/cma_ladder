import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K33.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K33';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => {
  const r = Math.round(x * 100) / 100;
  return `₹ ${r.toLocaleString('en-IN', Number.isInteger(r) ? {} : { minimumFractionDigits: 2 })}`;
};
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)));

describe('K33 uniform costing: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K33.average-cost-of-the-trade': (q) => {
        const t = rows(q) as [number, number][];
        const all = t.reduce((s, [u]) => s + u, 0);
        return rupee(t.reduce((s, [u, c]) => s + (u / all) * c, 0));
      },
      'K33.cost-with-the-rent-of-an-own-building': (q) => {
        const units = cap(q, /for ([\d,]+) units, without/);
        return rupee(rs(q)[0]! / units + rs(q)[1]! / units);
      },
      'K33.uniform-price-with-a-return': (q) => {
        const [u, c, k] = rows(q) as [[number, number], [number, number], [number, number]];
        return rupee((u[0] * c[0] + u[1] * c[1] + ((k[0] + k[1]) * pc(q)[0]!) / 100) / (u[0] + u[1]));
      },
      'K33.depreciation-by-the-common-method': (q) => {
        const [cost, unit] = rs(q) as [number, number];
        const p = pc(q)[0]! / 100;
        let left = cost - cost * p;
        if (q.prompt.text.includes('third year')) left -= left * p;
        return rupee(unit + (cost - left) * p * (1 / cap(q, /made ([\d,]+) units/)));
      },
      'K33.return-without-the-building': (q) => {
        const [profit, capital, building, rent] = rs(q) as [number, number, number, number];
        return (100 * (profit - rent)) / (capital - building);
      },
      'K33.saving-at-the-use-of-the-best-firm': (q) => {
        const [mine, best] = [cap(q, /P uses ([\d.]+) kg/), cap(q, /firm uses ([\d.]+) kg/)];
        const units = cap(q, /makes ([\d,]+) units/);
        return rupee(Math.round(units * mine * rs(q)[0]! - units * best * rs(q)[0]!));
      },
      'K33.cost-by-the-rules-of-the-group': (q) => {
        const [total, interest, dep, common, rent, salary] = rs(q) as [number, number, number, number, number, number];
        const u = cap(q, /for ([\d,]+) units\./);
        return rupee(total / u - interest / u + (common - dep) / u + rent / u + salary / u);
      },
      'K33.part-of-the-gap-from-idle-plant': (q) => {
        const fixed = rows(q)[1]![0]!;
        const [mine, other] = pc(q) as [number, number];
        return rupee(fixed * (1 - mine / other));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the firm that looks cheaper is the dearer one', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'K33.which-firm-is-really-cheaper', seed);
      const [ta, tb, rent, interest] = rs(q) as [number, number, number, number];
      const [ua, ub] = [cap(q, /for ([\d,]+) units, and/), cap(q, /for ([\d,]+) units of/)];
      expect(ta / ua).toBeLessThan(tb / ub);
      const gap = (ta + rent) / ua - (tb - interest) / ub;
      expect(gap).toBeGreaterThan(0);
      expect(answerOf(q)).toBe(`Firm Q, by ${rupee(gap)} a unit`);
    }
  });
});
