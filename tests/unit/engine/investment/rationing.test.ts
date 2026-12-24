import { describe, expect, it } from 'vitest';
import { allSets, feasibleSets, highestLoanRate, keepsConditions, lossByWaiting, npvNeeded, splitPlan, startsWithin } from '@/engine/investment/rationing';
import { bestPlan } from '@/engine/operations/linear';

const A = { outlays: [40, 20], npv: 18 };
const B = { outlays: [30, 30], npv: 15 };
const C = { outlays: [50, 10], npv: 20 };
const D = { outlays: [20, 0], npv: 5 };

describe('whole projects under several budgets', () => {
  it('lists the sets that keep both budgets, best first', () => {
    const sets = feasibleSets([A, B, C, D], [90, 45]);
    // A+C: 90 and 30, NPV 38. B+C: 80 and 40, NPV 35. A+B: 70 and 50, too much in year 2.
    expect(sets[0]).toEqual({ picks: [0, 2], outlays: [90, 30], npv: 38 });
    expect(sets.some((s) => s.picks.join() === '0,1')).toBe(false);
    expect(sets.at(-1)).toEqual({ picks: [], outlays: [0, 0], npv: 0 });
  });
  it('keeps conditions between projects', () => {
    expect(keepsConditions([0, 2], { clash: [[0, 2]] })).toBe(false);
    expect(keepsConditions([3], { needs: [[3, 1]] })).toBe(false);
    expect(keepsConditions([1, 3], { needs: [[3, 1]], must: [1] })).toBe(true);
    expect(feasibleSets([A, B, C, D], [90, 45], { clash: [[0, 2]], needs: [[2, 3]] })[0]!.picks).toEqual([2, 3]);
    expect(feasibleSets([A, B, C, D], [90, 45], { clash: [[0, 2]], needs: [[2, 3]] })[0]!.npv).toBe(25);
    expect(allSets(5)).toHaveLength(32);
  });
  it('counts cash that a project frees', () => {
    expect(feasibleSets([{ outlays: [10, -30], npv: 4 }, { outlays: [10, 60], npv: 9 }], [20, 30])[0]!.picks).toEqual([0, 1]);
  });
});

describe('projects that can be split', () => {
  it('one budget: follows the index, and the price is the index of the project that is cut', () => {
    const p = splitPlan([A, B, C, D], [80, 1000]);
    // NPV a rupee: A 0.45, B 0.5, C 0.4, D 0.25. B in full, A in full, a fifth of C.
    expect(p.shares.map((x) => Math.round(x * 1000) / 1000)).toEqual([1, 1, 0.2, 0]);
    expect(p.npv).toBeCloseTo(37, 9);
    expect(p.prices[0]).toBeCloseTo(0.4, 9);
    expect(p.prices[1]).toBeCloseTo(0, 9);
  });
  it('two budgets and two projects: agrees with the corners of the graph, and the prices explain the whole NPV', () => {
    const [x, y] = [{ outlays: [60, 30], npv: 24 }, { outlays: [40, 60], npv: 26 }];
    const p = splitPlan([x, y], [70, 60]);
    const g = bestPlan([{ a: 60, b: 40, sense: '<=', rhs: 70 }, { a: 30, b: 60, sense: '<=', rhs: 60 }, { a: 1, b: 0, sense: '<=', rhs: 1 }, { a: 0, b: 1, sense: '<=', rhs: 1 }], [24, 26], 'max');
    expect(p.npv).toBeCloseTo(g.value, 6);
    expect(70 * p.prices[0]! + 60 * p.prices[1]! + p.capPrices[0]! + p.capPrices[1]!).toBeCloseTo(p.npv, 9);
    expect(p.npv + p.prices[0]!).toBeCloseTo(splitPlan([x, y], [71, 60]).npv, 9);
  });
});

describe('waiting, loans and new proposals', () => {
  it('a year of waiting costs a share of the net present value', () => {
    expect(lossByWaiting(11, 10)).toBeCloseTo(1, 9);
    expect(lossByWaiting(1000, 10, 0.909)).toBeCloseTo(91, 9);
    // Budget 70 of 100: B or C may wait. C loses 2 for 50, B 1 for 30.
    const best = startsWithin([{ outlay: 40, npv: 18 }, { outlay: 30, npv: 11 }, { outlay: 30, npv: 22 }], 70, 1 / 1.1)[0]!;
    expect(best.now).toEqual([0, 2]);
    expect(best.npv).toBeCloseTo(50, 9);
  });
  it('the highest loan rate leaves nothing over', () => {
    expect(highestLoanRate(0.2, 10)).toBeCloseTo(32, 9);
    expect(highestLoanRate(0, 12)).toBeCloseTo(12, 9);
    const r = highestLoanRate(0.3, 10, 0.1) / 100;
    expect(1 + 0.3 - (1 + r) / 1.1 - 0.1 * (1 + r)).toBeCloseTo(0, 9);
    expect(npvNeeded([30, 20], [0.4, 0.1])).toBeCloseTo(14, 9);
  });
});
