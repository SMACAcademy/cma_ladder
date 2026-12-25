import { describe, expect, it } from 'vitest';
import { bestPlan, corners, crossing, feasible, redundant, spare, type Limit } from '@/engine/operations/linear';

const le = (a: number, b: number, rhs: number): Limit => ({ a, b, sense: '<=', rhs });
const ge = (a: number, b: number, rhs: number): Limit => ({ a, b, sense: '>=', rhs });

describe('linear programmes with two variables', () => {
  // 3x + 2y <= 120, x + 2y <= 80, x <= 35: corners (0,40), (20,30), (35,7.5), (35,0), (0,0).
  const three = [le(3, 2, 120), le(1, 2, 80), le(1, 0, 35)];

  it('finds the corners by hand figures', () => {
    expect(corners(three)).toEqual([[0, 40], [20, 30], [35, 7.5], [35, 0], [0, 0]]);
    expect(crossing(le(1, 1, 5), le(2, 2, 7))).toBeNull();
    expect(feasible(three, [20, 30])).toBe(true);
    expect(feasible(three, [21, 30])).toBe(false);
  });

  it('gives the best plan, and what is left over', () => {
    expect(bestPlan(three, [50, 40], 'max')).toEqual({ status: 'one', value: 2200, at: [[20, 30]] });
    expect(spare(three[2]!, [20, 30])).toBe(15);
    expect(spare(ge(1, 1, 40), [20, 30])).toBe(10);
  });

  it('knows many best plans, none, and no end', () => {
    expect(bestPlan(three, [30, 20], 'max')).toEqual({ status: 'many', value: 1200, at: [[20, 30], [35, 7.5]] });
    expect(bestPlan([le(1, 1, 5), ge(1, 1, 8)], [1, 1], 'max').status).toBe('none');
    const open = [ge(1, 1, 8), ge(2, 1, 10)];
    expect(bestPlan(open, [1, 1], 'max').status).toBe('endless');
    expect(bestPlan(open, [3, 2], 'min')).toEqual({ status: 'one', value: 18, at: [[2, 6]] });
    // The region has no end, but the profit has: y <= 5 and no worth in x.
    expect(bestPlan([le(-1, 1, 5), le(0, 1, 7)], [0, 1], 'max').value).toBe(7);
  });

  it('agrees with a search over whole plans', () => {
    for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) for (let c = 1; c <= 5; c++) {
      const limits = [le(a, b, 12 * a + 12 * b), le(b + 1, a, 12 * (a + b + 1)), le(1, 0, 20)];
      const best = bestPlan(limits, [c, 3], 'max');
      let most = 0;
      for (let x = 0; x <= 80; x++) for (let y = 0; y <= 80; y++) if (feasible(limits, [x, y])) most = Math.max(most, c * x + 3 * y);
      expect(best.value).toBeGreaterThanOrEqual(most - 1e-9);
      expect(best.at.every((p) => feasible(limits, p))).toBe(true);
      // The corners are the best even among fine steps.
      for (let x = 0; x <= 21; x += 0.5) for (let y = 0; y <= 60; y += 0.5) if (feasible(limits, [x, y])) expect(c * x + 3 * y).toBeLessThanOrEqual(best.value + 1e-9);
    }
  });

  it('sees a limit that never bites', () => {
    const limits = [le(1, 1, 10), le(1, 2, 30), le(1, 0, 6)];
    expect(limits.map((_, i) => redundant(limits, i))).toEqual([false, true, false]);
    expect(redundant([ge(1, 1, 4), ge(1, 1, 9)], 0)).toBe(true);
    expect(redundant([ge(1, 1, 4), ge(1, 0, 3)], 0)).toBe(false);
  });
});
