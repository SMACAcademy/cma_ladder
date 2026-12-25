import { describe, expect, it } from 'vitest';
import {
  averageMaterialPct, baumolLot, cashPlanCost, discountMissed, discountMissedCompound, held, millerOrr, paperCost, paperPrice, partDone, periodOf, tandon, withMargin,
} from '@/engine/finance/workingCapital';

describe('balances and margins', () => {
  it('turns a yearly flow into a balance and back', () => {
    expect(held(5_20_000, 3, 52)).toBe(30_000);
    expect(periodOf(30_000, 5_20_000, 52)).toBe(3);
  });
  it('values a part-finished unit', () => {
    expect(partDone(80, 60, 100, 50)).toBe(110);
    expect(averageMaterialPct(60)).toBe(80);
  });
  it('adds a margin on either base', () => {
    expect(withMargin(90_000, 10, 'net')).toBeCloseTo(99_000, 6);
    expect(withMargin(90_000, 10, 'total')).toBe(1_00_000);
  });
});

describe('credit terms', () => {
  it('2/10 net 45 on a 360-day year', () => {
    // 2 on 98 for 35 days.
    expect(discountMissed(2, 35, 360)).toBeCloseTo(20.99, 2);
    expect(discountMissedCompound(2, 35, 360)).toBeCloseTo(23.1, 1);
  });
});

describe('cash models', () => {
  it('Baumol: the two costs are equal at the best lot', () => {
    const lot = baumolLot(18_00_000, 100, 10);
    expect(lot).toBeCloseTo(60_000, 6);
    expect(cashPlanCost(18_00_000, 100, 10, 60_000)).toEqual({ selling: 3000, interest: 3000, total: 6000 });
    for (const other of [50_000, 70_000]) expect(cashPlanCost(18_00_000, 100, 10, other).total).toBeGreaterThan(6000);
  });
  it('Miller-Orr: the gap, and limits three gaps apart', () => {
    // 3 × 64 × 10,00,000 ÷ (4 × 0.0004) = 12,000 crore, whose cube root is near 4,932.
    const m = millerOrr(64, 10_00_000, 0.0004, 5000);
    expect(m.gap ** 3).toBeCloseTo((3 * 64 * 1e6) / 0.0016, -2);
    expect(m.upper - 5000).toBeCloseTo(3 * m.gap, 6);
    expect(m.average).toBeCloseTo((5000 + m.back + m.upper) / 3, 6);
  });
});

describe('bank finance and commercial paper', () => {
  it('Tandon methods', () => {
    // Assets 600, other liabilities 200, core 160: gap 400; own share 100, then 150, then 160 + 110.
    expect(tandon(600, 200, 160)).toEqual([300, 250, 130]);
  });
  it('price and cost of a paper undo each other', () => {
    expect(paperPrice(100, 9, 120, 360)).toBeCloseTo(97.087, 3);
    expect(paperCost(paperPrice(100, 9, 120, 360), 100, 120, 360)).toBeCloseTo(9, 9);
  });
});
