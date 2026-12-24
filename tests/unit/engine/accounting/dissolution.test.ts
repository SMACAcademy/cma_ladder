import { describe, expect, it } from 'vitest';
import {
  capitalBasis, capitalLayers, maximumLoss, paidByLayers, payInOrder, payRateably, premiumReturned, realisationResult, settleInsolvency, surplusOfEstate,
} from '@/engine/accounting/dissolution';

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('the Realisation Account', () => {
  it('finds a loss and a profit', () => {
    // Dr 5,00,000 + 76,000 + 9,000; Cr 80,000 + 5,000 + 3,90,000 + 60,000.
    expect(realisationResult({ assets: 5_00_000, provisions: 5000, liabilities: 80_000, received: 3_90_000, takenOver: 60_000, paid: 76_000, expenses: 9000 })).toBe(-50_000);
    expect(realisationResult({ assets: 1_00_000, liabilities: 0, received: 1_20_000, paid: 0, assumed: 2000 })).toBe(18_000);
  });
  it('returns a premium for the months that are left', () => expect(premiumReturned(90_000, 60, 36)).toBe(36_000));
});

describe('insolvency', () => {
  it('follows Garner v Murray', () => {
    // Loss 60,000 in 2:2:1. Charu: 5,000 - 12,000 = 7,000 short, estate 2,000, deficiency 5,000, borne 3:2.
    const r = settleInsolvency({ before: [90_000, 60_000, 5000], loss: 60_000, ratio: [2, 2, 1], insolvent: [2], estate: [0, 0, 2000], basis: capitalBasis([90_000, 60_000, 5000], [2]), cashForLoss: true });
    expect(r.deficiency).toEqual([0, 0, 5000]);
    expect(r.borne).toEqual([3000, 2000, 0]);
    expect(r.broughtIn).toEqual([24_000, 24_000, 0]);
    expect(r.final).toEqual([87_000, 58_000, 0]);
    // Money in equals money out: 1,55,000 of claims - 60,000 loss + 48,000 + 2,000 = 1,45,000.
    expect(sum(r.final)).toBe(1_45_000);
  });
  it('leaves out a solvent partner with a debit balance', () => expect(capitalBasis([70_000, -4000, 30_000, -9000], [3])).toEqual([70_000, 0, 30_000, 0]));
  it('can follow the profit ratio without cash for the loss', () => {
    const r = settleInsolvency({ before: [50_000, 30_000, -10_000], loss: 20_000, ratio: [2, 1, 1], insolvent: [2], estate: [0, 0, 0], basis: [2, 1, 0], cashForLoss: false });
    expect(r.final).toEqual([30_000, 20_000, 0]);
  });
  it('gives what is left of a private estate, and pays equal claims rateably', () => {
    expect([surplusOfEstate(50_000, 30_000), surplusOfEstate(20_000, 30_000)]).toEqual([20_000, 0]);
    expect(payRateably(30_000, [40_000, 20_000])).toEqual([20_000, 10_000]);
    expect(payRateably(90_000, [40_000, 20_000])).toEqual([40_000, 20_000]);
  });
});

describe('cash paid piece by piece', () => {
  it('pays each rank in full before the next', () => {
    expect(payInOrder(50_000, [[10_000], [20_000, 40_000], [5000]])).toEqual({ paid: [[10_000], [40_000 / 3, 80_000 / 3], [0]], left: 0 });
    expect(payInOrder(50_000, [[10_000], [5000]]).left).toBe(35_000);
  });
  it('builds the layers of the surplus capital method', () => {
    // Units 20,000, 25,000 and 30,000 in 3:2:1.
    expect(capitalLayers([60_000, 50_000, 30_000], [3, 2, 1])).toEqual([[0, 0, 5000], [0, 10_000, 5000], [60_000, 40_000, 20_000]]);
    expect(paidByLayers([60_000, 50_000, 30_000], [3, 2, 1], 11_000)).toEqual([0, 4000, 7000]);
  });
  it('works out the maximum loss, with one debit balance and with a chain of them', () => {
    const a = maximumLoss([60_000, 50_000, 10_000], [2, 2, 1], 30_000, [60_000, 50_000, 10_000]);
    expect([a.loss, a.after]).toEqual([90_000, [24_000, 14_000, -8000]]);
    expect(sum(a.payments)).toBeCloseTo(30_000, 6);
    expect(a.payments[0]).toBeCloseTo(24_000 - (8000 * 6) / 11, 6);
    const b = maximumLoss([60_000, 20_000, 10_000], [2, 2, 1], 5000, [60_000, 20_000, 10_000]);
    expect(b.payments).toEqual([5000, 0, 0]);
  });
  it('with debit balances shared in the profit ratio, both methods pay the same', () => {
    const [caps, ratio] = [[84_000, 61_000, 17_000, 40_000], [4, 3, 2, 1]];
    for (const cash of [3000, 12_000, 47_000, 90_000, 1_60_000]) {
      const [m, s] = [maximumLoss(caps, ratio, cash, ratio).payments, paidByLayers(caps, ratio, cash)];
      m.forEach((x, i) => expect(x).toBeCloseTo(s[i] ?? NaN, 6));
    }
  });
});
