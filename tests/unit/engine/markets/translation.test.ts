import { describe, expect, it } from 'vitest';
import { METHODS, atClosing, exposed, reserveOfYear, translated, type Sheet } from '@/engine/markets/translation';

const SHEET: Sheet = { cash: 100, debtors: 200, stock: 300, plant: 400, payables: 250, loan: 350 };

describe('translation of a balance sheet', () => {
  it('nets the items that take the closing rate', () => {
    expect(METHODS.map((m) => exposed(SHEET, m))).toEqual([400, 350, -300, -300]);
    expect(exposed(SHEET, 'temporal', true)).toBe(0);
    expect(exposed(SHEET, 'monetary', true)).toBe(-300);
  });

  it('the difference that makes both sides agree is the exposed sum times the move', () => {
    for (const m of METHODS) for (const market of [false, true]) for (const [a, b] of [[120, 126], [90, 84.5]] as const) {
      expect(translated(SHEET, m, a, b, market).difference).toBeCloseTo(exposed(SHEET, m, market) * (b - a), 9);
    }
  });

  it('all methods agree on short-term money items and part over the rest', () => {
    for (const m of METHODS) for (const i of ['cash', 'debtors', 'payables'] as const) expect(atClosing(m, i)).toBe(true);
    expect(METHODS.map((m) => atClosing(m, 'plant'))).toEqual([true, false, false, false]);
    expect(METHODS.map((m) => atClosing(m, 'loan'))).toEqual([true, false, true, true]);
    expect(METHODS.map((m) => atClosing(m, 'stock'))).toEqual([true, true, false, false]);
  });

  it('difference of a year with profit', () => {
    // 1,000 × 6 + 200 × 2
    expect(reserveOfYear({ opening: 1000, profit: 200, open: 90, average: 94, close: 96 })).toBeCloseTo(6400, 9);
  });
});
