import { describe, expect, it } from 'vitest';
import { expectedLossPct, fill, holdingMonths, poolFlows, proRata, retentionPct, smallestPool } from '@/engine/investment/securitisation';

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('securitisation', () => {
  it('fills the layers in order, and never more than there is', () => {
    expect(fill(13, [8, 12, 80])).toEqual([8, 5, 0]);
    expect(fill(120, [8, 12, 80])).toEqual([8, 12, 80]);
    expect(fill(0, [8, 12])).toEqual([0, 0]);
    expect(proRata(10, [70, 20, 10])).toEqual([7, 2, 1]);
  });
  it('a pool pays back its balance, with and without prepayment', () => {
    const plain = poolFlows(100, 10, 4);
    expect(plain.map((y) => y.interest)).toEqual([10, 7.5, 5, 2.5]);
    expect(plain[3]!.closing).toBeCloseTo(0, 9);
    const early = poolFlows(100, 10, 4, [0.4]);
    expect(early[0]!.prepaid).toBe(30);
    expect(add(early.map((y) => y.interest))).toBeCloseTo(10 + 0.6 * 15, 9);
    expect(add(early.map((y) => y.planned + y.prepaid))).toBeCloseTo(100, 9);
  });
  it('retention and holding period turn at two years', () => {
    expect([retentionPct(24), retentionPct(25), retentionPct(240, true)]).toEqual([5, 10, 5]);
    expect([holdingMonths(24), holdingMonths(36)]).toEqual([3, 6]);
  });
  it('expected loss and the smallest pool', () => {
    expect(expectedLossPct(6, 50)).toBe(3);
    const size = smallestPool(3, 3, 0.5);
    expect(size).toBe(200);
    expect((size * 0.5) / 100 * 3).toBeCloseTo(3, 9);
  });
});
