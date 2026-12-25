import { describe, expect, it } from 'vitest';
import { carried, cashAtFloor, collections, cycleLength, projectTime, residues, runsForSmallerError } from '@/engine/operations/trials';

describe('numbers by the residue method', () => {
  it('follows the rule by hand: 5r + 3, modulo 16, seed 7', () => {
    // 38 = 2 × 16 + 6; 33 = 2 × 16 + 1; 8; 43 = 2 × 16 + 11
    expect(residues({ a: 5, b: 3, m: 16 }, 7, 4)).toEqual([6, 1, 8, 11]);
    expect(cycleLength({ a: 5, b: 3, m: 16 }, 7)).toBe(16);
  });
  it('a poor rule repeats itself early', () => {
    // 2, 4, 8, 6, 2 …
    expect(residues({ a: 2, b: 0, m: 10 }, 1, 5)).toEqual([2, 4, 8, 6, 2]);
    expect(cycleLength({ a: 2, b: 0, m: 10 }, 1)).toBe(4);
    expect(cycleLength({ a: 1, b: 5, m: 20 }, 3)).toBe(4);
  });
  it('refuses broken rules', () => expect(() => residues({ a: 0, b: 1, m: 9 }, 1, 2)).toThrow(RangeError));
});

describe('runs', () => {
  it('carries work over, and work is neither lost nor made', () => {
    const [cap, come] = [[10, 10, 12, 10], [12, 9, 15, 2]];
    const days = carried(cap, come, 1);
    expect(days.map((d) => d.done)).toEqual([10, 10, 12, 7]);
    expect(days.map((d) => d.left)).toEqual([3, 2, 5, 0]);
    expect(days.map((d) => d.spare)).toEqual([0, 0, 0, 3]);
    expect(1 + 12 + 9 + 15 + 2).toBe(10 + 10 + 12 + 7);
  });
  it('a project takes its longest path', () => {
    const paths = [[0, 1, 3], [0, 2, 3]];
    expect(projectTime([4, 6, 5, 2], paths)).toEqual({ time: 12, critical: [0], lengths: [12, 11] });
    expect(projectTime([4, 5, 5, 2], paths).critical).toEqual([0, 1]);
  });
  it('money comes in late', () => {
    expect(collections([200, 300], [60, 40], [100])).toEqual([160, 260]);
    expect(collections([200, 300, 100], [50, 30, 20], [100, 400])).toEqual([240, 290, 180]);
    expect(() => collections([1], [50, 50], [])).toThrow(RangeError);
  });
  it('cash is kept at the floor by a loan with interest', () => {
    const run = cashAtFloor(50, [-60, 30, 100], 20, 2);
    // Month 1: −10, so 30 are borrowed. Month 2: 20 + 30 − 0.6 = 49.4, so 29.4 go back. Month 3: interest on 0.6.
    expect(run[0]).toMatchObject({ borrowed: 30, closing: 20, loan: 30 });
    expect(run[1]!.interest).toBeCloseTo(0.6, 9);
    expect(run[1]!.repaid).toBeCloseTo(29.4, 9);
    expect(run[2]!.loan).toBeCloseTo(0, 9);
    expect(run[2]!.closing).toBeCloseTo(20 + 100 - 0.012 - 0.6, 9);
  });
  it('four times the runs for half the error', () => expect([runsForSmallerError(100, 2), runsForSmallerError(400, 3)]).toEqual([400, 3600]));
});
