import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack } from '@/content/F/F29.pack';
import { templates } from '@/generators/F/F29';
import { packSuite } from './C01.suite';

describe('F29 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the two companies hold', () => {
    expect(F.ni).toEqual({ equity: 14.4 / 0.15, value: 136, k0: 1800 / 136 });
    expect([F.noi.value, F.noi.equity, F.noi.ke, F.mm]).toEqual([120, 80, 18, 18]);
    expect(F.view.map((x) => Number(toDecimals(x, 6)))).toEqual([15, 14, 13.9, 15.8]);
    expect(F.freed).toBeCloseTo(9.6 + 4 - 12, 9);
    expect(0.1 * 14.4).toBeCloseTo(0.1 * 18 - 0.09 * 4, 9);
    expect([F.tax.plain, F.tax.value, F.tax.ke, F.tax.k0]).toEqual([90, 100, 18, 13.5]);
    // The shareholders get (18 − 3.6) × 75% on equity of 60.
    expect((14.4 * 0.75) / 60).toBeCloseTo(0.18, 9);
  });
});
