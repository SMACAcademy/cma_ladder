import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack } from '@/content/F/F17.pack';
import { templates } from '@/generators/F/F17';
import { packSuite } from './C01.suite';

describe('F17 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the cable company hold', () => {
    expect(F.book).toBeCloseTo((40 * 15 + 120 + 350) / 100, 9);
    expect(F.market).toBeCloseTo((120 * 15 + 120 + 350) / 180, 9);
    expect(F.market).toBeCloseTo(12.61, 2);
    expect([F.breakKept, F.breakLoan]).toEqual([30, 50]);
    expect(F.bands.map((x) => Number(toDecimals(x, 6)))).toEqual([11.8, 12.4, 13]);
    // Project R: ₹ 5 lakh at 12.4% and ₹ 10 lakh at 13%.
    expect((5 * 12.4 + 10 * 13) / 15).toBeCloseTo(12.8, 9);
  });

  it('the figures of the questions hold', () => {
    expect((160 * 0.15 + 1.2 + 3.5) / 2.2).toBeCloseTo(13.05, 2);
    expect((250 * 0.124 - 200 * 0.12) / 50).toBeCloseTo(0.14, 9);
    expect(0.7 * 40 - 21).toBeCloseTo(7, 9);
  });
});
