import { describe, expect, it } from 'vitest';
import { FEE, FLOAT, LOAN_RATE, SMALL_LOSS, pack } from '@/content/R/R21.pack';
import { templates } from '@/generators/R/R21';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('R21 topic pack', () => {
  packSuite(pack, templates, 15);

  it('worked examples and figures of the cards', () => {
    expect(LOAN_RATE).toBeCloseTo(((1400 / 19_400) * 36_500) / 60, 9);
    expect([FLOAT, FEE, SMALL_LOSS]).toEqual([1_20_000, 250, 17_000]);
    const md = JSON.stringify(pack);
    for (const x of ['43.90%', '₹ 1,20,000', '₹ 17,000', '₹ 15,300']) expect(md).toContain(x);
    expect(0.85 * 18_000).toBe(15_300);
    expect(32_000 - Math.min(25_000, 0.85 * 32_000)).toBe(7_000);
  });

  it('states the limits in force and calls no plan a rule', () => {
    const text = JSON.stringify(pack.lesson);
    for (const x of ['1 January 2027', '₹ 10,000', '₹ 2,00,000', 'up to 5% of the loans', '36 months', 'its start was put off', 'still pilots']) expect(text).toContain(x);
    expect(text).not.toMatch(/0\.4%|within three (working )?days/);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
