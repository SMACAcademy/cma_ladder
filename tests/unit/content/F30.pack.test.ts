import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack } from '@/content/F/F30.pack';
import { templates } from '@/generators/F/F30';
import { packSuite } from './C01.suite';

describe('F30 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the figures of the lamp company hold', () => {
    expect([F.o, F.f, F.now, F.up]).toEqual([40 / 20, 20 / 16, 6, 7.5]);
    expect([F.eps.shares, F.eps.loan, F.eps.preference]).toEqual([(24 * 0.75) / 3, (20 * 0.75) / 2, (24 * 0.75 - 4) / 2]);
    expect(F.loanPoint).toBeCloseTo(16, 9);
    expect(F.preferencePoint).toBeCloseTo(20, 9);
    // At ₹ 20 lakh: 16 × 75% ÷ 3 and (16 × 75% − 4) ÷ 2.
    expect((16 * 0.75) / 3).toBe((16 * 0.75 - 4) / 2);
  });
});
