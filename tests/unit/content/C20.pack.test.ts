import { describe, expect, it } from 'vitest';
import { BEST, BY_KG, BY_MARGIN, BY_NRV, BY_SALES, GAINS, HUSK, HUSK_REVERSE, JOINT, MARGIN, NRV, PROFIT, SPLIT, pack } from '@/content/C/C20.pack';
import { templates } from '@/generators/C/C20';
import { packSuite } from './C01.suite';

describe('C20 topic pack', () => {
  packSuite(pack, templates, 12);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
  });

  it('the worked example agrees with a hand working', () => {
    expect([HUSK, JOINT, SPLIT]).toEqual([8000, 240_000, [180_000, 120_000]]);
    // ₹ 24 a kg; 80% of value; NRV 2,12,000 + 1,08,000 = 3,20,000, so 75%.
    expect([BY_KG, BY_SALES, NRV, BY_NRV]).toEqual([[96_000, 144_000], [144_000, 96_000], [212_000, 108_000], [159_000, 81_000]]);
    // 80% of 2,44,000 = 1,95,200 − 32,000; 80% of 1,56,000 = 1,24,800 − 48,000.
    expect(MARGIN.rate).toBeCloseTo(0.2, 12);
    expect(BY_MARGIN).toEqual([163_200, 76_800]);
    for (const share of [BY_KG, BY_SALES, BY_NRV, BY_MARGIN]) expect(share[0] + share[1]).toBe(JOINT);
  });

  it('the choice to process and the by-product table agree with a hand working', () => {
    expect([PROFIT, GAINS, BEST]).toEqual([80_000, [32_000, -12_000], 92_000]);
    // Refined oil 2,12,000 + raw cake 1,20,000 − 2,40,000.
    expect(NRV[0] + SPLIT[1] - JOINT).toBe(BEST);
    expect(HUSK_REVERSE).toBe(7100);
  });
});
