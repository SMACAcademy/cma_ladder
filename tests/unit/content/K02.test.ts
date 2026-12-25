import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K02.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K02';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rupee = (x: number) => {
  const r = Math.round(x * 100) / 100;
  return `₹ ${r.toLocaleString('en-IN', Number.isInteger(r) ? {} : { minimumFractionDigits: 2 })}`;
};
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => n(x)));

describe('K02 cost control and cost reduction: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K02.unit-cost-with-less-spend-and-more-output': (q) => {
        const u = cap(q, /on ([\d,]+) /);
        const [less, up] = pc(q) as [number, number];
        return rupee((rs(q)[0]! - (rs(q)[0]! * less) / 100) / (u + (u * up) / 100));
      },
      'K02.unit-cost-after-higher-pay-and-output': (q) => {
        const [m, w, f] = rs(q) as [number, number, number];
        const u = cap(q, /makes ([\d,]+) units/);
        const [raise, up] = pc(q) as [number, number];
        const made = u + (u * up) / 100;
        return rupee((made * m + u * w * (1 + raise / 100) + u * f) / made);
      },
      'K02.real-part-of-a-lower-unit-cost': (q) => {
        const [old, now, drop, later] = rs(q) as [number, number, number, number];
        return rupee(old - drop * cap(q, /takes ([\d,]+) kg/) - later - now);
      },
      'K02.what-a-cut-costs-in-the-end': (q) => {
        const [saved, c, r] = rs(q) as [number, number, number];
        const [p1, p0] = pc(q) as [number, number];
        const h = cap(q, /run ([\d,]+) hours/);
        let left = saved;
        for (let y = 0; y < cap(q, /next (\d) years/); y++) left -= (h * p1 / 100 - h * p0 / 100) * (c + r);
        return rupee(-left);
      },
      'K02.spending-on-control-that-pays-best': (q) => {
        const t = rows(q) as [number, number][];
        const low = Math.min(...t.map(([a, b]) => a + b));
        expect(t.filter(([a, b]) => a + b === low)).toHaveLength(1);
        return rupee(t.find(([a, b]) => a + b === low)![0]);
      },
      'K02.saving-from-reduction-and-from-control': (q) => {
        const [a0, s0, s1, a1] = rs(q) as [number, number, number, number];
        const u = cap(q, /makes ([\d,]+) units/);
        return rupee(u * (q.prompt.text.includes('**cost control**') ? a0 - s0 - (a1 - s1) : s0 - s1));
      },
      'K02.month-in-which-the-programme-has-paid': (q) => {
        const [once, fee, saving] = rs(q) as [number, number, number];
        const start = cap(q, /first (\d+) months/);
        let [debt, month] = [once, 0];
        while (debt > 1e-6 && month < 100) {
          month += 1;
          debt += month <= start ? fee : -saving;
        }
        expect(Math.abs(debt)).toBeLessThan(1e-6);
        return String(month);
      },
      'K02.fixed-cost-cut-for-a-planned-break-even': (q) => {
        const [price, variable, fixed, lower] = rs(q) as [number, number, number, number];
        const u = (cap(q, /can make ([\d,]+)/) * pc(q)[0]!) / 100;
        // At the planned units, sales less all costs are nil once the cut is made.
        return rupee(-(u * (price - lower) - u * variable - fixed));
      },
      'K02.net-saving-when-more-units-come-back': (q) => {
        const [saving, each, once] = rs(q) as [number, number, number];
        const [r0, r1] = pc(q) as [number, number];
        const u = cap(q, /each of ([\d,]+) units/);
        return rupee(u * saving - ((u * r1) / 100 - (u * r0) / 100) * each - once / cap(q, /for (\d) years/));
      },
      'K02.fall-in-sales-that-undoes-the-saving': (q) => {
        const [price, variable, saving] = rs(q) as [number, number, number];
        const u = cap(q, /sells ([\d,]+) /);
        const need = (u * (price - variable)) / (price - variable + saving);
        return Math.round((1000 * (u - need)) / u) / 10;
      },
      'K02.gain-of-two-proposals-together': (q) => {
        const [price, c, off, once, saving] = rs(q) as [number, number, number, number, number];
        const u = cap(q, /sells ([\d,]+) /);
        const more = u + (u * pc(q)[0]!) / 100;
        const v = price - c;
        return rupee(more * (price - off) - more * (v - saving) - once - (u * price - u * v));
      },
    },
  });
  intermediateChecks(templates, pack);

  it('an adviser who is paid to the end: the wrong option is the month in which that programme would be even', () => {
    let seen = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>(templates, 'K02.month-in-which-the-programme-has-paid', seed);
      const slip = q.errors?.find((e) => e.mistake.startsWith('Paid the adviser'));
      if (!slip) continue;
      seen += 1;
      const [once, fee, saving] = rs(q) as [number, number, number];
      const x = Number(q.options.find((o) => o.id === slip.value)!.text.replace(/,/g, ''));
      const left = (month: number) => once + fee * month - saving * (month - cap(q, /first (\d+) months/));
      expect(Math.abs(left(x))).toBeLessThan((saving - fee) / 2);
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('each level of control can be the best one', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 80; seed++) {
      const q = build<McqQuestion>(templates, 'K02.spending-on-control-that-pays-best', seed);
      seen.add(rows(q).findIndex((r) => rupee(r[0]!) === answerOf(q)));
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });
});
