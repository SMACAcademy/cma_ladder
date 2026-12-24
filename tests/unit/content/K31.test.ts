import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K31.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K31';
import { build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => `₹ ${Math.round(x).toLocaleString('en-IN')}`;
const say = (x: number) => `${rupee(Math.abs(x))} ${x > 0 ? 'favourable' : 'adverse'}`;

describe('K31 ratios, budgets and profit planning: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // 1,000 budgeted hours: hours worked and the worth of the output.
      'K31.efficiency-behind-the-activity': (q) => ((pc(q)[0]! * 10) / (pc(q)[1]! * 10)) * 100,
      'K31.units-of-the-second-product': (q) => {
        const [ha, hb, worked, small] = [cap(q, /standard time of (\d+) hours/), cap(q, /large one with (\d+) hours/), cap(q, /([\d,]+) hours were worked/), cap(q, /([\d,]+) of the small model/)];
        return ((worked / hb) * pc(q)[0]!) / 100 - (small * ha) / hb;
      },
      'K31.calendar-ratio-of-the-month': (q) => {
        const budget = cap(q, /rests on (\d+) working/);
        const sundays = q.prompt.text.includes('One Sunday') ? 1 : cap(q, /(\d+) Sundays/);
        return 100 + (100 * (sundays - cap(q, /closed on (\d+) of/))) / budget;
      },
      'K31.capacity-usage-planned-in-the-budget': (q) => {
        const perDay = cap(q, /set at ([\d,]+) machine/) / cap(q, /on (\d+) days/) / cap(q, /has (\d+) machines/);
        return (perDay / (8 * cap(q, /in (\d) shifts/))) * 100;
      },
      'K31.wages-with-idle-time': (q) => {
        const base = (cap(q, /budgeted ([\d,]+) labour/) * rs(q)[0]!) / 100;
        return rupee(base * pc(q)[0]! + base * pc(q)[1]!);
      },
      'K31.one-ratio-of-three-in-rupees': (q) => {
        const [k, c, e] = pc(q).map((x) => x / 100) as [number, number, number];
        const f = rs(q)[0]!;
        return say(q.prompt.text.includes('**capacity') ? f * k * c - f * k : f * k * c * e - f * k * c);
      },
      'K31.stock-by-the-cost-ratio': (q) => {
        const [out, v, stock] = rs(q) as [number, number, number];
        return rupee((stock / out) * (/₹ [\d,]+ adverse/.test(q.prompt.text) ? out + v : out - v));
      },
      'K31.workers-for-an-order-from-the-ratios': (q) => {
        const one = (cap(q, /in (\d+) days/) * 8 * pc(q)[0]!) / 100;
        const made = (one * pc(q)[1]!) / 100 / cap(q, /time of ([\d.]+) hours/);
        return cap(q, /order for ([\d,]+) units/) / made;
      },
      'K31.one-efficiency-ratio-for-three-shops': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)) as [number, number, number]);
        const worked = rows.map(([b, c]) => b * c);
        const all = worked.reduce((a, b) => a + b, 0);
        return rows.reduce((s, [, , e], i) => s + (e * worked[i]!) / all, 0);
      },
      'K31.operating-profit-that-the-owners-need': (q) => {
        const [own, loan] = rs(q) as [number, number];
        const [wish, interest, tax] = pc(q) as [number, number, number];
        return rupee(((own * wish) / 100 / (100 - tax)) * 100 + (loan * interest) / 100);
      },
      'K31.units-for-the-goal-beyond-a-limit': (q) => {
        const [price, variable, fixed, wish, hire] = rs(q) as [number, number, number, number, number];
        const without = (fixed + wish) / (price - variable);
        return without <= cap(q, /machines can make ([\d,]+) units/) ? without : without + hire / (price - variable);
      },
      'K31.price-that-reaches-the-goal': (q) => {
        const [, variable, fixed, wish] = rs(q) as [number, number, number, number];
        const left = cap(q, /sells ([\d,]+) units/) * (1 - pc(q)[0]! / 100);
        return rupee((left * variable + fixed + wish) / left);
      },
      'K31.efficiency-ratio-that-closes-the-gap': (q) => {
        const [planned, wish, wages] = rs(q) as [number, number, number];
        return pc(q)[0]! / (1 - (wish - planned) / wages);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('the further machine is needed in some plans and not in others', () => {
    const hired = Array.from({ length: 200 }, (_, i) => {
      const q = build<McqQuestion>(templates, 'K31.units-for-the-goal-beyond-a-limit', i + 1);
      const over = n(q.options.find((o) => o.id === q.answer)!.text) > cap(q, /machines can make ([\d,]+) units/);
      expect(q.explanation.includes('no machine is hired')).toBe(!over);
      return over;
    }).filter(Boolean).length;
    expect(hired).toBeGreaterThan(60);
    expect(hired).toBeLessThan(170);
  });

  it('praise and blame in the first template fit the activity ratio in every seed', () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'K31.efficiency-behind-the-activity', seed);
      const [activity, capacity] = pc(q) as [number, number];
      expect(q.prompt.text.includes('praise')).toBe(activity > 100);
      const e = (100 * activity) / capacity;
      if (q.explanation.includes('nothing to praise')) expect(e < 100 && activity > 100).toBe(true);
      if (q.explanation.includes('wrong people')) expect(e > 100 && activity < 100).toBe(true);
      ends.add(q.explanation.split('. ')[1]!.slice(0, 20));
    }
    expect(ends.size).toBeGreaterThanOrEqual(3);
  });
});
