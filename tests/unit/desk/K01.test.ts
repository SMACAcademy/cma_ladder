import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K01';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['K01.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('K01 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('two chains: the gap of the head falls apart into the part, idle plant and the range', () => {
    const advice = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const row = (r: number) => s.prompt.tables![0]!.rows[r]!.slice(1).map((x) => num(x)) as [number, number];
      const [u, ops, sell, service] = [row(0), row(2), row(4), row(5)];
      const raw = ops[0] / u[0] - ops[1] / u[1];
      expect(raw).toBeCloseTo(g(s, /cost ₹ ([\d,]+) more for each \w+\. Our/), 6);
      expect(raw).toBeCloseTo(g(s, /work of ₹ ([\d,]+), shown/) + v.idle! + v.range!, 6);
      // The plant as full as the rival's would carry the same fixed cost with more units.
      const fixed = g(s, /fixed costs of ₹ ([\d,]+) a year/);
      const full = (g(s, /capacity of ([\d,]+) a/) * g(s, /rival is used at (\d+)%/)) / 100;
      expect(v.idle).toBeCloseTo(fixed / u[0] - fixed / full, 6);
      const lost = (u[0] * g(s, /to lose (\d+)%/) * g(s, /with a contribution of ₹ ([\d,]+)/)) / 100;
      expect(lost).toBeGreaterThan((sell[0] + service[0]) / 10);
      expect(all(s)).toContain(`The profit falls by ₹ ${(lost - (sell[0] + service[0]) / 10).toLocaleString('en-IN')}`);
      // Each proposal is taken up only if it brings more than it costs, and the total holds the good ones only.
      const a = g(s, /would take ([\d,]+) plain/) * (g(s, /own name at ₹ ([\d,]+) each/) - g(s, /variable cost is ₹ ([\d,]+) each/));
      const b = u[0] * (g(s, /would cost ₹ ([\d,]+) less/) - g(s, /better .* costs ₹ ([\d,]+) more/));
      expect(v.a).toBeCloseTo(Math.abs(a), 4);
      expect(v.both).toBeCloseTo(Math.max(a, 0) + Math.max(b, 0), 4);
      const said = /\*\*Take up ([AB](?: and B)?), and reject ([^*]+)\.\*\*/.exec(all(s))!;
      expect(said[1]).toBe([a > 0 ? 'A' : '', b > 0 ? 'B' : ''].filter(Boolean).join(' and '));
      expect(all(s)).toContain(`= a ${a > 0 ? 'gain' : 'loss'} of ₹ ${Math.abs(a).toLocaleString('en-IN')}`);
      expect(all(s)).toMatch(/is a matter of scope, a driver of \*\*structure\*\*/);
      advice.add(said[1]!);
    });
    expect([...advice].sort()).toEqual(['A', 'A and B', 'B']);
  });

  it('cheap or special: either way can win, and at the units found both earn the same', () => {
    const won = new Set<string>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const [units0, price, variable, fixed] = [g(s, /sells ([\d,]+)/), g(s, /at ₹ ([\d,]+) each/), g(s, /variable cost is ₹ ([\d,]+)/), g(s, /fixed costs are ₹ ([\d,]+)/)];
      const c = (r: number, k: number) => num(s.prompt.tables![0]!.rows[r]![k]);
      expect(v.now).toBeCloseTo(units0 * (price - variable) - fixed, 4);
      expect(v.even! * (price + c(0, 2) - variable - c(1, 2)) - fixed - c(2, 2)).toBeCloseTo(v.low!, 4);
      const expected = units0 * (1 - c(3, 2) / 100);
      expect(v.special! > v.low!).toBe(expected > v.even!);
      // No better plan is left open: the cheaper design without the lower price earns no more than the way of low cost.
      const saved = c(1, 1);
      expect(units0 * (price - variable + saved) - fixed - c(2, 1)).toBeLessThanOrEqual(v.low! + 0.01);
      const lead = /If about ([\d,]+) units fewer than the ([\d,]+) were sold/.exec(all(s));
      if (lead) {
        const cL = price - c(0, 1) - variable + saved;
        expect((num(lead[2]) - num(lead[1])) * cL - fixed - c(2, 1)).toBeGreaterThanOrEqual(v.special! - 0.01);
        expect((num(lead[2]) - num(lead[1]) - 1) * cL - fixed - c(2, 1)).toBeLessThan(v.special!);
      }
      const way = /Take the (special way|way of low cost)/.exec(all(s))![1]!;
      expect(way).toBe(v.special! > v.low! ? 'special way' : 'way of low cost');
      won.add(way);
    });
    expect(won.size).toBe(2);
  });

  it('five notes: two on structure, three on execution, and no driver twice', () => {
    const starts = new Set<string>();
    sweep(unit(3), (s) => {
      // The answer names a trouble only if the notes of this sheet hold it.
      for (const word of ['second coat', 'across the yard', 'small shops']) if (all(s).includes(word)) expect(s.prompt.text).toContain(word);
      const named = [...all(s).matchAll(/\*\*([^*]+)\*\*, a driver of (structure|execution)/g)];
      expect(named.filter((m) => m[2] === 'structure')).toHaveLength(2);
      expect(new Set(named.map((m) => m[1])).size).toBe(5);
      starts.add(s.prompt.text.slice(0, 20));
    });
    expect(starts.size).toBe(3);
  });
});
