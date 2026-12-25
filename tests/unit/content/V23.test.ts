import { describe, expect, it } from 'vitest';
import { pack } from '@/content/V/V23.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/V/V23';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const col = (q: McqQuestion, c = 1) => q.prompt.tables![0]!.rows.map((r) => n(r[c]));

describe('V23 mutual funds: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'V23.one-bad-share-in-a-pool': (q) => {
        const [x = NaN, y = NaN, f = NaN, g = NaN] = pc(q);
        const a = rs(q)[0]!;
        return a * (x / 100) * (f / 100) - a * (y / 100) * (g / 100);
      },
      'V23.what-the-regular-plan-costs-more': (q) => (rs(q)[0]! * (pc(q)[1]! - pc(q)[0]!)) / 100,
      'V23.average-cost-of-a-unit-in-a-plan': (q) => {
        let [paid, units] = [0, 0];
        for (const nav of col(q)) { paid += rs(q)[0]!; units += rs(q)[0]! / nav; }
        return paid / units;
      },
      'V23.units-left-in-a-withdrawal-plan': (q) => col(q).reduce((u, nav) => u - rs(q)[0]! / nav, cap(q, /holds ([\d,]+) units/)),
      'V23.new-units-from-a-distribution': (q) => {
        const [units, [d = NaN, nav = NaN]] = [cap(q, /holds ([\d,]+) units/), rs(q).slice(1)];
        return (units * d) / (/Just before/.test(q.prompt.text) ? nav - d : nav);
      },
      'V23.leaving-a-close-ended-scheme': (q) => cap(q, /holds ([\d,]+) units/) * rs(q)[0]! * (1 + (/above the NAV/.test(q.prompt.text) ? 1 : -1) * (pc(q)[0]! / 100)) * (1 - pc(q)[1]! / 100),
      'V23.plan-against-one-payment': (q) => {
        const [s = NaN, all = NaN, end = NaN] = rs(q);
        const d = Math.round(col(q).reduce((t, nav) => t + s / nav, 0) * end - (all / col(q)[0]!) * end);
        expect(all).toBe(4 * s);
        return `The plan is worth ₹ ${Math.abs(d).toLocaleString('en-IN')} ${d > 0 ? 'more' : 'less'}`;
      },
      'V23.worth-after-a-transfer-plan': (q) => {
        const [start = NaN, move = NaN] = rs(q);
        let [liquid, units] = [start, 0];
        for (const nav of col(q)) { liquid += (liquid * pc(q)[0]!) / 100; liquid -= move; units += move / nav; }
        return liquid + units * col(q)[2]!;
      },
      'V23.payout-after-tax-in-hand': (q) => {
        const [nav = NaN, d = NaN] = rs(q);
        const units = cap(q, /hold ([\d,]+) units/);
        return units * (nav - d) + units * d * (1 - pc(q)[0]! / 100);
      },
      'V23.direct-and-regular-after-some-years': (q) => {
        const [d = NaN, r = NaN, g = NaN] = pc(q);
        const y = cap(q, /after (\d) years/);
        return rs(q)[0]! * ((1 + (g - d) / 100) ** y - (1 + (g - r) / 100) ** y);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the reason for the result speaks of all later purchases and not of most dates', () => {
    for (let i = 1; i <= 200; i++) {
      const q = build<McqQuestion>(templates, 'V23.plan-against-one-payment', i);
      const navs = q.prompt.tables![0]!.rows.map((r) => n(r[1]));
      const later = navs.slice(1).reduce((t, x) => t + 1 / x, 0) / 3;
      expect(q.explanation).toContain(later > 1 / navs[0]! ? 'later purchases brought more units' : 'later purchases brought fewer units');
      expect(q.explanation).not.toContain('mostly');
    }
  });

  it('the plan wins at times and loses at others', () => {
    const more = Array.from({ length: 300 }, (_, i) => /more$/.test(answerOf(build<McqQuestion>(templates, 'V23.plan-against-one-payment', i + 1)))).filter(Boolean).length;
    expect(more).toBeGreaterThan(90);
    expect(more).toBeLessThan(210);
  });
});
