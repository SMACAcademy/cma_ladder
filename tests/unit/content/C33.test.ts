import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C33.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C33';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const move = (x: number) => `${x > 0 ? 'Rises' : 'Falls'} by ${inr(x)}`;
const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((c) => n(c)));
const col = (q: McqQuestion, c: number) => rows(q).reduce((t, r) => t + r[c]!, 0);

describe('C33 differential cost, and the two systems in depth: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C33.cost-saved-by-a-smaller-output': (q) => col(q, 1) - col(q, 2),
      'C33.differential-cost-of-each-extra-unit': (q) => {
        const [x, y] = rs(q) as [number, number];
        const [low, high] = [cap(q, /when ([\d,]+) units are made in a month/), cap(q, /and to ₹ \d+ a unit when ([\d,]+) units/)];
        const z = n(answerOf(q));
        expect(low * x + (high - low) * z).toBeCloseTo(high * y, 6);
        return z;
      },
      'C33.most-extra-fixed-cost-to-accept': (q) => {
        const [price, variable, cut] = rs(q) as [number, number, number];
        const [old, more] = [cap(q, /sells ([\d,]+) units/), cap(q, /sell ([\d,]+) more/)];
        const depot = n(answerOf(q));
        expect((old + more) * (price - cut) - (old + more) * variable - depot).toBe(old * price - old * variable);
        return depot;
      },
      'C33.profit-when-output-moves-up': (q) => {
        const t = rows(q);
        const p = (c: number) => t[0]![c]! * t[1]![c]! - t[0]![c]! * t[2]![c]! - t[3]![c]! - t[4]![c]!;
        return move(p(2) - p(1));
      },
      'C33.gain-from-further-work': (q) => {
        const [, now, work, later] = rs(q) as [number, number, number, number];
        const u = cap(q, /left with ([\d,]+)/);
        return u * later - u * work - u * now;
      },
      'C33.rework-or-scrap': (q) => {
        const [, scrap, price, material, wages] = rs(q) as [number, number, number, number, number];
        const u = cap(q, /finds that ([\d,]+)/);
        const v = (wages * cap(q, /of which (\d+)% is variable/)) / 100;
        const rework = u * price - u * (material + wages + v);
        const gap = rework - u * scrap;
        return gap > 0 ? `Rework them: better by ${inr(gap)}` : `Sell them as scrap: better by ${inr(gap)}`;
      },
      'C33.a-change-of-material': (q) => {
        const t = q.prompt.tables![0]!.rows.map((r) => r.map((c) => (c.match(/\d[\d,]*/g) ?? []).map((x) => Number(x.replace(/,/g, '')))));
        const units = cap(q, /makes ([\d,]+) units/);
        const cost = (c: number) => units * (t[0]![c]![0]! * t[0]![c]![1]! + t[1]![c]![0]! * t[1]![c]![1]! + t[1]![c]![0]! * t[2]![c]![0]!);
        return move(cost(2) + rs(q)[0]! - cost(1));
      },
      'C33.year-with-the-higher-absorption-profit': (q) => q.prompt.tables![0]!.rows.filter((r) => n(r[1]) - n(r[2]) > 0).map((r) => r[0]).join(),
      'C33.gap-over-three-years': (q) => {
        // Year by year: the change in stock at the rate.
        let [stock, gap] = [0, 0];
        for (const r of rows(q)) {
          const next = stock + r[1]! - r[2]!;
          expect(next).toBeGreaterThan(0);
          gap += (next - stock) * rs(q)[0]!;
          stock = next;
        }
        return gap;
      },
      'C33.output-needed-to-report-a-profit': (q) => {
        const [each, fixed, target] = rs(q) as [number, number, number];
        const rate = fixed / cap(q, /normal output of ([\d,]+)/);
        const sold = cap(q, /will sell ([\d,]+)/);
        const made = n(answerOf(q));
        expect(sold * (each - rate) - (fixed - made * rate)).toBeCloseTo(target, 6);
        return made;
      },
      'C33.normal-output-behind-the-rate': (q) => {
        const [fixed, marginal, absorption] = rs(q) as [number, number, number];
        const normal = n(answerOf(q));
        const stock = cap(q, /made ([\d,]+) units/) - cap(q, /sold ([\d,]+)/);
        expect(marginal + (stock * fixed) / normal).toBeCloseTo(absorption, 6);
        return normal;
      },
      'C33.marginal-profit-with-older-stock': (q) => {
        const [opening, , sold, price, v0, , v1, fixed] = rows(q).map((r) => r[1]!) as number[] as [number, number, number, number, number, number, number, number];
        return opening * (price - v0) + (sold - opening) * (price - v1) - fixed;
      },
      'C33.absorption-profit-with-older-stock': (q) => {
        const [opening, value, made, normal, sold, price, v, fixed] = rows(q).map((r) => r[1]!) as [number, number, number, number, number, number, number, number];
        const rate = fixed / normal;
        return opening * (price - value) + (sold - opening) * (price - v - rate) - (fixed - made * rate);
      },
      'C33.no-profit-under-absorption-costing': (q) => {
        const [each, production, office] = rs(q) as [number, number, number];
        const [made, normal] = [cap(q, /will make ([\d,]+)/), cap(q, /normal output of ([\d,]+)/)];
        const sold = n(answerOf(q));
        expect(sold).toBeLessThan(made);
        // Marginal profit plus the overhead carried forward in stock is nil.
        expect(sold * each - production - office + ((made - sold) * production) / normal).toBeCloseTo(0, 6);
        return sold;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('both courses, and every year, come up as the answer', () => {
    const spread = (id: string, of: (s: string) => string, least: number, kinds: number) => {
      const got = Array.from({ length: 200 }, (_, i) => of(answerOf(build<McqQuestion>(templates, id, i + 1))));
      const counts = [...new Set(got)].map((x) => got.filter((y) => y === x).length);
      expect(counts.length, id).toBe(kinds);
      expect(Math.min(...counts), `${id}: ${counts.join(' ')}`).toBeGreaterThanOrEqual(least);
    };
    for (const id of ['C33.profit-when-output-moves-up', 'C33.rework-or-scrap', 'C33.a-change-of-material']) spread(id, (s) => s.split(' ')[0]!, 40, 2);
    spread('C33.year-with-the-higher-absorption-profit', (s) => s, 25, 4);
  });

  it('statements that hold only with steady costs, or only for fixed overhead, say so', () => {
    // 1,000 units fall to 900, but the rate rises from 20 to 26: absorption costing is then higher.
    expect(900 * 26 - 1000 * 20).toBeGreaterThan(0);
    const ids = ['C33.true-two-systems-over-years', 'C33.true-which-system', 'C33.true-differential-cost', 'C33.three-statements-two-systems', 'C33.three-statements-differential'];
    const shown = ids.flatMap((id) => Array.from({ length: 60 }, (_, i) => {
      const q = build<McqQuestion>(templates, id, i + 1);
      return [q.prompt.text, ...q.options.map((o) => o.text)].join('\n');
    })).join('\n').split('\n');
    const about = (x: RegExp) => shown.filter((s) => x.test(s));
    expect(about(/when stock falls/).length).toBeGreaterThan(0);
    for (const s of about(/when stock (falls|goes down)/i)) expect(s).toMatch(/steady unit costs/);
    expect(about(/no overhead is under-absorbed|average cost of the extra units/)).toEqual([]);
  });
});
