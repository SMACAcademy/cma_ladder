import { describe, expect, it } from 'vitest';
import { balloon, cashFromSale, costOfOwning, each, firstOfPattern, givenUp, hiddenRate, loanByInstalment, loanInEqualParts, outflowsOfBuying, rateAfterTax, rentFor, rentInAdvance, riseThatEvensOut, taxOnSale, worth, writtenDown } from '@/engine/investment/leasing';

const f = (pct: number, n: number) => Array.from({ length: n }, (_, i) => (1 + pct / 100) ** -(i + 1));
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('leasing', () => {
  it('a loan is cleared by its instalments', () => {
    const inst = 100_000 / add(f(12, 4));
    const rows = loanByInstalment(100_000, 12, inst, 4);
    expect(rows[3]!.closing).toBeCloseTo(0, 6);
    expect(rows[3]!.interest).toBeCloseTo((rows[3]!.opening * 12) / 100, 6);
    expect(add(rows.map((r) => r.principal))).toBeCloseTo(100_000, 6);
    const parts = loanInEqualParts(60_000, 10, 3);
    expect(parts.map((r) => r.paid)).toEqual([26_000, 24_000, 22_000]);
  });

  it('at the rate after tax, a loan of the full price costs the price: only depreciation and sale are left', () => {
    const [price, rate, tax, n] = [100_000, 12, 25, 4];
    const k = rateAfterTax(rate, tax);
    expect(k).toBe(9);
    const dep = each(price / n, n);
    for (const loan of [loanByInstalment(price, rate, price / add(f(rate, n)), n), loanInEqualParts(price, rate, n)]) {
      expect(worth(outflowsOfBuying(loan, dep, tax, 8_000), f(k, n))).toBeCloseTo(costOfOwning({ price, depreciation: dep, taxPct: tax, factors: f(k, n), end: 8_000 }), 4);
    }
    // At any other rate the way of paying back matters.
    const at14 = (l: ReturnType<typeof loanInEqualParts>) => worth(outflowsOfBuying(l, dep, tax), f(14, n));
    expect(at14(loanByInstalment(price, rate, price / add(f(rate, n)), n))).toBeLessThan(at14(loanInEqualParts(price, rate, n)));
  });

  it('written down value', () => expect(writtenDown(1000, 40, 3)).toEqual([400, 240, 144]));

  it('rents of every plan are worth the cost', () => {
    const g = f(10, 3);
    expect(worth(each(rentFor(90_000, add(g), 30) * 0.7, 3), g)).toBeCloseTo(90_000, 6);
    const r = rentInAdvance(90_000, g, 30);
    expect(r + r * (g[0]! + g[1]!) - 0.3 * r * add(g)).toBeCloseTo(90_000, 6);
    const x = firstOfPattern(90_000, [1, 1.1, 1.21], g);
    expect(worth([x, 1.1 * x, 1.21 * x], g)).toBeCloseTo(90_000, 6);
    const b = balloon(90_000, [20_000, 20_000], g);
    expect(worth([20_000, 20_000, b], g)).toBeCloseTo(90_000, 6);
  });

  it('the hidden rate makes both sides equal, in arrear and in advance', () => {
    const r = hiddenRate(100_000, [40_000, 40_000, 30_000], 10_000);
    expect(worth([40_000, 40_000, 40_000], f(r, 3))).toBeCloseTo(100_000, 4);
    const a = hiddenRate(100_000, [40_000, 40_000, 40_000], 0, true) / 100;
    expect(40_000 + 40_000 / (1 + a) + 40_000 / (1 + a) ** 2).toBeCloseTo(100_000, 4);
  });
});

describe('sale and lease back, and rents in foreign money', () => {
  it('cash of the day: tax on the gain only, and tax back on a loss', () => {
    expect(taxOnSale(60, 40, 25)).toBe(5);
    expect(cashFromSale({ price: 60, book: 40, taxPct: 25, loan: 10 })).toBe(45);
    expect(cashFromSale({ price: 30, book: 36, taxPct: 25 })).toBe(31.5);
  });
  it('at the rate of the loan, a deal priced like the loan gives up just its cash', () => {
    // No tax: price 100, rents of a 10% loan, nothing left at the end.
    const rent = 100 / add(f(10, 3));
    expect(givenUp({ rents: each(rent, 3), depreciation: each(0, 3), taxPct: 0, factors: f(10, 3) })).toBeCloseTo(100, 9);
    expect(givenUp({ rents: [0, 0], depreciation: [50, 50], taxPct: 20, factors: [0.9, 0.8], end: 10 })).toBeCloseTo(10 * 1.7 + 8 * 0.8, 9);
  });
  it('at the rise that evens out, both leases cost the same', () => {
    expect(1.06 * (1 + riseThatEvensOut(11, 6) / 100)).toBeCloseTo(1.11, 12);
  });
});
