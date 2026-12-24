import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C33';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const text = (s: ReturnType<typeof deskSheet>) => s.answer.map((a) => a.text).join('\n');

describe('tables hold together', () => {
  it('three years: both statements add up, and the agreement carries one into the other', () => sweep(unit(1), (s) => {
    const [m, a, g] = [/^Marginal/, /^Absorption/, /^Overhead moved/];
    for (const c of [1, 2, 3, 4]) {
      expect(line(s, m, /^Contribution/, c) - line(s, m, /^Less/, c)).toBe(line(s, m, /^Profit/, c));
      expect(line(s, a, /^Units sold/, c) + line(s, a, /^Over-absorbed/, c)).toBe(line(s, a, /^Profit/, c));
      expect(line(s, g, /^Marginal/, c) + line(s, g, /^Add/, c) - line(s, g, /^Less/, c)).toBe(line(s, a, /^Profit/, c));
    }
    expect(line(s, m, /^Profit/, 1) + line(s, m, /^Profit/, 2) + line(s, m, /^Profit/, 3)).toBe(line(s, m, /^Profit/, 4));
    expect(line(s, g, /^Closing/, 1)).toBe(line(s, g, /^Opening/, 2));
    expect(line(s, g, /^Closing/, 2)).toBe(line(s, g, /^Opening/, 3));
  }));

  it('levels: the steps add up to the change in profit, and the best level differs from seed to seed', () => {
    const best = new Set<number>();
    sweep(unit(2), (s) => {
      const p = [1, 2, 3, 4].map((c) => line(s, /^Sales, cost/, /^Profit/, c));
      for (const c of [1, 2, 3]) {
        expect(line(s, /^Each step/, /^Differential rev/, c) - line(s, /^Each step/, /^Less/, c)).toBe(line(s, /^Each step/, /^Gain/, c));
        expect(p[c]! - p[c - 1]!).toBe(line(s, /^Each step/, /^Gain/, c));
      }
      const top = p.indexOf(Math.max(...p));
      best.add(top);
      expect(text(s)).toContain(`${s.prompt.tables![0]!.head[top + 1]}${top === 3 ? '.' : ' and stop'}`);
    });
    expect(best.size).toBeGreaterThanOrEqual(2);
  });

  it('bonus: Plan B always reports more, and marginal costing shows no difference', () => sweep(unit(3), (s) => {
    const v = values(s) as Record<string, number>;
    expect(v.pb!).toBeGreaterThan(v.m!);
    expect(v.pa!).toBeLessThan(v.m!);
    for (const c of [1, 2]) expect(line(s, /^Profit by absorption/, /units ×/, c) + line(s, /^Profit by absorption/, /^Over/, c)).toBe(line(s, /^Profit by absorption/, /^Profit/, c));
  }));
});

describe('worked by hand from the printed figures', () => {
  it('three years', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['13,000 | 12,500 | 14,000', '10,500 | 12,000 | 15,500']);
    for (const x of ['at ₹ 277 a unit', 'cost of ₹ 153', '₹ 6,02,000 a year', 'output of 14,000']) expect(s.prompt.text).toContain(x);
    // 124 a unit: 13,02,000, 14,88,000 and 19,22,000 less 6,02,000. Rate 43; stock 2,500, 3,000, 1,500.
    expect(values(s)).toEqual({ m1: 700_000, a1: 807_500, m2: 886_000, a2: 907_500, a3: 1_320_000 - 1500 * 43, held: 64_500 });
  });

  it('four levels', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)[0]).toBe('₹ 290 | ₹ 285 | ₹ 275 | ₹ 260');
    // 7,000 x 290 = 20,30,000 less 14,30,000; 9,000 x 285 = 25,65,000 less 17,49,000; 13,000 x 260 = 33,80,000 less 24,61,000.
    expect(values(s)).toEqual({ p0: 600_000, r1: 535_000, c1: 319_000, g1: 216_000, best: 919_000 });
  });

  it('bonus', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s)).toEqual(['₹ 211 a unit', '₹ 148 a unit', '₹ 1,76,000 a year', '8,000 units a year']);
    // Rate 22, margin 41: 5,500 x 41 = 2,25,500, less 3,000 x 22 under Plan A. 5,500 x 63 less 1,76,000. 2% of 66,000. 3,000 x 148.
    expect(values(s)).toEqual({ pa: 159_500, pb: 225_500, m: 170_500, extra: 1320, tied: 444_000 });
  });
});
