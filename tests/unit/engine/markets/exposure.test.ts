import { describe, expect, it } from 'vitest';
import { coverOfPayment, coverOfReceipt, evenDiscount, grown, netting, openResult, sharedRate, withOption } from '@/engine/markets/exposure';

describe('exposure', () => {
  it('open positions', () => {
    expect(openResult(1000, 90, 92)).toBe(2000);
    expect(openResult(-1000, 90, 92)).toBe(-2000);
    expect(grown(12, 3)).toBeCloseTo(1.03, 12);
  });

  it('money market: worked by hand', () => {
    const p = coverOfPayment({ amount: 101000, ask: 90, placeAt: 4, borrowAt: 12, months: 3 });
    expect([p.place, p.rupees, p.cost].map(Math.round)).toEqual([100000, 9000000, 9270000]);
    const r = coverOfReceipt({ amount: 102000, bid: 90, borrowAt: 8, placeAt: 6, months: 3 });
    expect([r.loan, r.rupees, r.proceeds].map(Math.round)).toEqual([100000, 9000000, 9135000]);
  });

  it('options: the better of strike and spot, with the premium in both cases', () => {
    const call = (spot: number) => withOption({ kind: 'call', amount: 100, strike: 90, premium: 2, rate: 10, months: 6, spot });
    expect(call(95)).toMatchObject({ used: true });
    expect(call(95).total).toBeCloseTo(9000 + 210, 9);
    expect(call(85).total).toBeCloseTo(8500 + 210, 9);
    const put = (spot: number) => withOption({ kind: 'put', amount: 100, strike: 90, premium: 2, rate: 10, months: 6, spot });
    expect(put(95).total).toBeCloseTo(9500 - 210, 9);
    expect(put(85).total).toBeCloseTo(9000 - 210, 9);
  });

  it('netting keeps every company whole', () => {
    const x = netting([[0, 50, 20], [30, 0, 40], [10, 60, 0]]);
    expect(x.pays).toEqual([70, 70, 70]);
    expect(x.gets).toEqual([40, 110, 60]);
    expect(x.net).toEqual([-30, 40, -10]);
    expect([x.before, x.after, x.pairs]).toEqual([210, 40, 20 + 10 + 20]);
  });

  it('sharing beyond a band, and the largest discount', () => {
    expect(sharedRate({ base: 100, now: 102, bandPct: 3, sellerPct: 50 })).toBe(102);
    expect(sharedRate({ base: 100, now: 107, bandPct: 3, sellerPct: 50 })).toBeCloseTo(105, 9);
    expect(sharedRate({ base: 100, now: 93, bandPct: 3, sellerPct: 25 })).toBeCloseTo(96, 9);
    const d = evenDiscount(90, 91, 12, 3);
    expect(90 * (1 - d / 100) * 1.03).toBeCloseTo(91, 9);
  });
});
